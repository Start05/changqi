import base64
import json
import logging
import os
import re
import ssl
from io import BytesIO
from urllib.error import URLError
from urllib.request import Request, urlopen

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from PIL import Image, UnidentifiedImageError
from rest_framework import serializers
from rest_framework.exceptions import APIException, ValidationError
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .accounts import AccountView, ServiceUnavailable, read_input
from .models import AiRecord, Course, PreferredSchool, Profile

logger = logging.getLogger(__name__)


class ProviderError(APIException):
    status_code = 502
    default_detail = "模型服务暂时无法返回有效结果，请稍后重试。"


CA_BUNDLE_FALLBACKS = (
    "/etc/ssl/cert.pem",
    "/usr/local/etc/openssl@3/cert.pem",
    "/usr/local/etc/openssl/cert.pem",
)


def tls_context():
    """构造 HTTPS 校验上下文；本机 Python 缺省证书时回退到系统根证书。"""
    context = ssl.create_default_context()
    for candidate in (getattr(settings, "AI_CA_BUNDLE", ""), *CA_BUNDLE_FALLBACKS):
        if candidate and os.path.isfile(candidate):
            try:
                context.load_verify_locations(candidate)
            except (OSError, ssl.SSLError):
                continue
            break
    return context


def provider_answer(model, instructions, content):
    if not settings.AI_API_KEY:
        raise ServiceUnavailable("模型服务尚未配置，请设置 AI_API_KEY。")
    body = {
        "model": model,
        "stream": False,
        "max_tokens": settings.AI_MAX_TOKENS,
        # 关闭深度思考：接口只读取 message.content，避免思考过程占满输出额度。
        "enable_thinking": False,
        "messages": [
            {"role": "system", "content": instructions},
            {"role": "user", "content": content},
        ],
    }
    request = Request(
        settings.AI_API_URL,
        data=json.dumps(body, ensure_ascii=False).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {settings.AI_API_KEY}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=settings.AI_TIMEOUT, context=tls_context()) as response:
            payload = json.loads(response.read(4 * 1024 * 1024))
        answer = payload["choices"][0]["message"].get("content")
        if not isinstance(answer, str) or not answer.strip():
            raise ValueError("empty model response")
        return answer
    except (OSError, URLError, KeyError, IndexError, TypeError, ValueError) as exc:
        logger.warning("model call failed: %s", exc)
        raise ProviderError() from exc


def decode_result(answer, schema, *, many=False):
    try:
        value = extract_json(answer, many=many)
        if many:
            validator = schema(data=value, many=True, allow_empty=False, max_length=100)
        else:
            validator = schema(data=value)
        if not validator.is_valid():
            logger.warning("model output failed schema: %s | %s",
                           validator.errors, answer[:300].replace("\n", " "))
            raise ValueError("invalid model schema")
        return validator.data
    except (ValueError, IndexError, TypeError) as exc:
        raise ProviderError() from exc


def extract_json(answer, *, many=False):
    """取出模型输出中的 JSON：兼容 ``` 代码块、前后说明文字和截断的代码块。"""
    text = answer.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[A-Za-z0-9_-]*\s*", "", text)
        text = re.sub(r"\s*```$", "", text).strip()
    try:
        return json.loads(text)
    except ValueError:
        opener, closer = ("[", "]") if many else ("{", "}")
        start, end = text.find(opener), text.rfind(closer)
        if start < 0 or end <= start:
            logger.warning("model output is not JSON: %s", text[:300].replace("\n", " "))
            raise
        return json.loads(text[start:end + 1])


def model_result(model, prompt, content, schema, *, many=False):
    return decode_result(provider_answer(model, prompt, content), schema, many=many)


def save_result(owner, kind, result):
    AiRecord.objects.update_or_create(owner=owner, kind=kind, defaults={"result": result})


def read_result(owner, kind):
    return AiRecord.objects.filter(owner=owner, kind=kind).values_list("result", flat=True).first()


class ModelInput(serializers.Serializer):
    modelType = serializers.ChoiceField(choices=[0, 1, 2], default=0)


class QuestionInput(ModelInput):
    question = serializers.CharField(max_length=2000)


class QuestionView(AccountView):
    permission_classes = [AllowAny]
    throttle_scope = "ai"

    def post(self, request):
        data = read_input(QuestionInput, request)
        model = settings.AI_MODELS[data["modelType"]]
        answer = provider_answer(
            model,
            "你是一位留学咨询顾问。使用中文提供准确、实用的留学建议。"
            "仅回答留学相关问题，遇到录取政策、签证和学费等可能变化的信息时，提示用户核对官方来源。",
            data["question"],
        )
        return Response({
            "answer": answer,
            "model": model,
            "modelType": ("快速模型", "进阶模型", "最优模型")[data["modelType"]],
        })


class PersonalInfoInput(ModelInput):
    personalInfo = serializers.DictField()

    def validate_personalInfo(self, value):
        if len(json.dumps(value, ensure_ascii=False)) > 8000:
            raise serializers.ValidationError("申请信息过长。")
        return value


class NationResult(serializers.Serializer):
    name = serializers.CharField(max_length=80)
    englishName = serializers.CharField(max_length=80)
    reason = serializers.CharField(max_length=2500)
    degree = serializers.IntegerField(min_value=0, max_value=100)


class NationsView(AccountView):
    throttle_scope = "ai"

    def get(self, request):
        return Response(read_result(request.user, "nations"))

    def post(self, request):
        data = read_input(PersonalInfoInput, request)
        model = settings.AI_MODELS[data["modelType"]]
        result = model_result(
            model,
            "按学位、专业、语言、预算和学制推荐3至6个留学目的地。"
            "只输出JSON数组，每项包含中文国家或地区名name、英文标准名englishName（例如 United States、United Kingdom）、理由reason、0至100整数匹配度degree。"
            "将预算按人民币理解，涉及费用与签证变化时提示查阅最新官方信息。",
            json.dumps(data["personalInfo"], ensure_ascii=False),
            NationResult,
            many=True,
        )
        payload = {"nationRecommendations": result, "model": model}
        with transaction.atomic():
            save_result(request.user, "nations", payload)
            Profile.objects.update_or_create(
                user=request.user, defaults={"recommendation_info": data["personalInfo"]}
            )
        return Response(payload)


class SchoolResult(serializers.Serializer):
    chineseName = serializers.CharField(max_length=160)
    englishName = serializers.CharField(max_length=160)
    reason = serializers.CharField(max_length=2500)
    score = serializers.FloatField(min_value=0, max_value=100)
    gpa = serializers.FloatField(min_value=0, max_value=4)


class SchoolsView(AccountView):
    throttle_scope = "ai"

    def post(self, request):
        data = read_input(PersonalInfoInput, request)
        model = settings.AI_MODELS[data["modelType"]]
        result = model_result(
            model,
            "根据目标国家和专业推荐3至5所院校。只输出JSON数组，每项包含院校中文名chineseName、"
            "英文名englishName、理由reason、建议的百分制备考目标score和4.0制GPA目标gpa。"
            "所有数值都是规划参考，不要声称是学校官方录取门槛。",
            json.dumps(data["personalInfo"], ensure_ascii=False),
            SchoolResult,
            many=True,
        )
        return Response({"schoolRecommendations": result, "model": model})


class AdviceResult(serializers.Serializer):
    title = serializers.CharField(max_length=160)
    content = serializers.CharField(max_length=2000)


def study_records(user):
    courses = list(Course.objects.filter(semester__owner=user).values("name", "credits", "score", "gpa")[:150])
    if len(courses) < 6:
        raise ValidationError("请先在绩点管理中录入至少 6 门课程。")
    schools = list(PreferredSchool.objects.filter(owner=user).values(
        "country", "university", "program", "required_gpa", "required_score"
    )[:30])
    return courses, schools


class GpaSuggestionView(AccountView):
    throttle_scope = "ai"

    def get(self, request):
        return Response(read_result(request.user, "gpa"))

    def post(self, request):
        courses, schools = study_records(request.user)
        result = model_result(
            settings.AI_MODELS[1],
            "综合已修课程与心仪院校，给出2至6条中文GPA提升建议。只输出JSON数组，每项包含title和content。",
            json.dumps({"课程": courses, "院校": schools}, ensure_ascii=False, default=str),
            AdviceResult,
            many=True,
        )
        payload = {"gpaSuggestions": result}
        save_result(request.user, "gpa", payload)
        return Response(payload)


class PlanDateInput(serializers.Serializer):
    expectedYear = serializers.IntegerField(min_value=2000, max_value=2100)
    expectedMonth = serializers.IntegerField(min_value=1, max_value=12)

    def validate(self, attrs):
        now = timezone.localdate()
        if (attrs["expectedYear"], attrs["expectedMonth"]) < (now.year, now.month):
            raise serializers.ValidationError("预计出国时间不能早于本月。")
        return attrs


class PlanItemResult(serializers.Serializer):
    title = serializers.CharField(max_length=160)
    content = serializers.CharField(max_length=2000)
    priority = serializers.IntegerField(min_value=1, max_value=5)


class QuarterResult(serializers.Serializer):
    quarter = serializers.ChoiceField(choices=["Q1", "Q2", "Q3", "Q4"])
    plans = PlanItemResult(many=True, allow_empty=False, max_length=12)


class YearResult(serializers.Serializer):
    year = serializers.IntegerField(min_value=2000, max_value=2100)
    quarters = QuarterResult(many=True, allow_empty=False, max_length=4)


class PlanResult(serializers.Serializer):
    years = YearResult(many=True, allow_empty=False, max_length=6)


class PlanProgressInput(serializers.Serializer):
    taskId = serializers.IntegerField(min_value=1)
    completed = serializers.BooleanField()


class PlanView(AccountView):
    throttle_scope = "ai"

    def get(self, request):
        return Response(read_result(request.user, "plan"))

    def post(self, request):
        date = read_input(PlanDateInput, request)
        courses, schools = study_records(request.user)
        if not schools:
            raise ValidationError("请先添加至少 1 所心仪院校。")
        now = timezone.localdate()
        if date["expectedYear"] > now.year + 5:
            raise ValidationError("请选择未来五年内的出国时间。")
        result = model_result(
            settings.AI_MODELS[1],
            "根据用户课程、院校和预计出国时间，按年份和季度生成留学路线图。"
            "只输出JSON对象，顶层years数组，每项包含整数year和quarters数组，"
            "每季度包含quarter（Q1至Q4）和plans数组，每个任务包含title、content和1至5的整数priority。"
            "只安排当前季度至目标日期内的任务，任务以中文书写，按时间排序。",
            json.dumps({"当前日期": now.isoformat(), "目标日期": date, "课程": courses, "院校": schools},
                       ensure_ascii=False, default=str),
            PlanResult,
        )
        for year in result["years"]:
            if not now.year <= year["year"] <= date["expectedYear"]:
                raise ProviderError()
        payload = {"plan": result, **date, "completedTaskIds": []}
        save_result(request.user, "plan", payload)
        return Response(payload)

    @transaction.atomic
    def patch(self, request):
        data = read_input(PlanProgressInput, request)
        record = AiRecord.objects.select_for_update().filter(owner=request.user, kind="plan").first()
        if record is None:
            raise ValidationError("请先生成留学规划。")
        payload = record.result
        total = sum(len(quarter["plans"]) for year in payload["plan"]["years"] for quarter in year["quarters"])
        if data["taskId"] > total:
            raise ValidationError("该规划任务不存在。")
        completed = set(payload["completedTaskIds"])
        if data["completed"]:
            completed.add(data["taskId"])
        else:
            completed.discard(data["taskId"])
        payload["completedTaskIds"] = sorted(completed)
        record.save(update_fields=["result", "updated_at"])
        return Response({"completedTaskIds": payload["completedTaskIds"]})


class RecognizedCourse(serializers.Serializer):
    name = serializers.CharField(max_length=120)
    credit = serializers.FloatField(min_value=0, max_value=100)
    score = serializers.CharField(max_length=20, allow_blank=True)
    gradePoint = serializers.FloatField(min_value=0, max_value=5)


GRADE_SCORES = {
    "优秀": 95, "良好": 85, "中等": 75, "及格": 65, "不及格": 50,
    "合格": 75, "不合格": 50, "通过": 75, "不通过": 50,
}


def parse_score(value):
    """成绩可能是 98、98# 这样的数字，也可能是优秀/良好/中等这样的等级。"""
    text = str(value).strip().replace("#", "").replace("分", "")
    try:
        return float(text)
    except ValueError:
        return GRADE_SCORES.get(text)


def normalize_transcript(rows):
    """把等级成绩和 5 分制绩点统一成百分制分数、4 分制绩点，并丢弃总分等无效行。"""
    valid, skipped = [], 0
    for row in rows:
        score = parse_score(row["score"])
        if row["credit"] <= 0 or score is None or not 0 <= score <= 100:
            skipped += 1
            continue
        row["score"] = score
        valid.append(row)
    # 整批出现大于 4.0 的绩点，说明成绩单是 5 分制，统一换算，避免同一批数据两种量纲。
    five_point = any(row["gradePoint"] > 4 for row in valid)
    for row in valid:
        grade_point = row["gradePoint"] * 0.8 if five_point else row["gradePoint"]
        row["gradePoint"] = round(min(max(grade_point, 0), 4), 2)
    return valid, skipped


class TranscriptView(AccountView):
    throttle_scope = "ai"
    parser_classes = [MultiPartParser]

    def post(self, request):
        upload = request.FILES.get("file")
        if not upload or upload.size > 5 * 1024 * 1024:
            raise ValidationError("请选择 5 MB 以内的成绩单图片。")
        image_data = upload.read()
        try:
            with Image.open(BytesIO(image_data)) as image:
                if image.format not in {"PNG", "JPEG", "WEBP"} or image.width * image.height > 20_000_000:
                    raise ValueError("unsupported format or dimensions")
                content_type = Image.MIME[image.format]
                image.verify()
        except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError) as exc:
            raise ValidationError("成绩单须为有效的 PNG、JPEG 或 WebP 图片。") from exc
        encoded = base64.b64encode(image_data).decode("ascii")
        result = model_result(
            settings.AI_VISION_MODEL,
            "读取成绩单，只输出JSON数组，每项包含name、credit、score、gradePoint。"
            "score为成绩列原文：数字（如98#）保留原样，等级（优秀/良好/中等/及格/不及格）保留文字，"
            "不要自行换算，也不要猜测。gradePoint为4.0制，若原始为5分制乘0.8后输出。"
            "跳过总分行、CET等证书行和看不清的行。只输出JSON。",
            [
                {"type": "text", "text": "请识别此成绩单上的课程。"},
                {"type": "image_url", "image_url": {"url": f"data:{content_type};base64,{encoded}"}},
            ],
            RecognizedCourse,
            many=True,
        )
        courses, skipped = normalize_transcript(result)
        if not courses:
            raise ValidationError("未能从图片中识别出有效课程，请换一张清晰、完整的成绩单。")
        return Response({
            "coursesInformation": courses,
            "model": settings.AI_VISION_MODEL,
            "skipped": skipped,
        })
