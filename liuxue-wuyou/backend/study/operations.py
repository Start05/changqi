import logging
import re
from datetime import timedelta
from io import BytesIO
from time import perf_counter

import psutil
from django.conf import settings
from django.core.mail import EmailMultiAlternatives, get_connection
from django.db import IntegrityError, connection, transaction
from django.db.models import Avg, Count, Q
from django.db.models.functions import TruncDate
from django.utils import timezone
from django.utils.encoding import force_str
from markdown_it import MarkdownIt
from PIL import Image, UnidentifiedImageError
from rest_framework import permissions, serializers, status
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response

from .accounts import AccountView, ServiceUnavailable, read_input
from .models import AgencyApplication, AgencyMailBatch, Course, Profile, User
from .pagination import ListPagination

logger = logging.getLogger(__name__)
markdown = MarkdownIt("commonmark", {"html": False})
template_variable = re.compile(r"\{\{\s*([A-Za-z]+)\s*\}\}")
markdown_punctuation = re.compile(r"([\\\x21-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e])")
audience_fields = (
    "majorCategory", "budgetCategory", "regionCategory", "degreeCategory", "languagePass",
)
recommendation_fields = (
    "currentMajor", "desiredMajors", "currentEducation", "targetDegree", "languagePreferences",
    "minBudget", "maxBudget", "minDuration", "maxDuration",
)
mail_variables = {*audience_fields, "username", "currentMajor", "minBudget", "maxBudget"}


class AudienceInput(serializers.Serializer):
    majorCategory = serializers.ChoiceField(choices=("文科", "理科", "工科", "艺术", "音乐", "商科", "医科"), allow_blank=True, required=False)
    budgetCategory = serializers.ChoiceField(choices=("高预算", "中预算", "低预算"), allow_blank=True, required=False)
    regionCategory = serializers.ChoiceField(choices=("英澳", "欧洲小语言地区", "东南亚", "北美", "俄罗斯"), allow_blank=True, required=False)
    degreeCategory = serializers.ChoiceField(choices=("本科", "硕士", "博士"), allow_blank=True, required=False)
    languagePass = serializers.ChoiceField(choices=("已通过", "未通过"), allow_blank=True, required=False)


class PreferenceInput(AudienceInput):
    marketingOptIn = serializers.BooleanField(required=False)


def profile_preferences(profile):
    return {**profile.audience_preferences, "marketingOptIn": profile.marketing_opt_in}


class PreferencesView(AccountView):
    def get(self, request):
        profile, _ = Profile.objects.get_or_create(user=request.user)
        return Response(profile_preferences(profile))

    @transaction.atomic
    def patch(self, request):
        data = read_input(PreferenceInput, request)
        profile, _ = Profile.objects.select_for_update().get_or_create(user=request.user)
        profile.marketing_opt_in = data.pop("marketingOptIn", profile.marketing_opt_in)
        profile.audience_preferences = {**profile.audience_preferences, **data}
        profile.save(update_fields=["marketing_opt_in", "audience_preferences"])
        return Response(profile_preferences(profile))


class AdminView(AccountView):
    permission_classes = [permissions.IsAdminUser]


class ProfileQuery(AudienceInput):
    search = serializers.CharField(max_length=120, allow_blank=True, required=False)
    mailOnly = serializers.BooleanField(default=False)


def matching_profiles(filters, *, mail_only=False):
    matches = Profile.objects.select_related("user").filter(user__is_active=True)
    if mail_only:
        matches = matches.filter(marketing_opt_in=True, user__email__gt="")
    for key in audience_fields:
        if filters.get(key):
            matches = matches.filter(**{f"audience_preferences__{key}": filters[key]})
    return matches.order_by("user_id")


def profile_row(profile):
    user = profile.user
    info = {key: value for key, value in profile.recommendation_info.items() if key in recommendation_fields}
    return {
        **info,
        **profile.audience_preferences,
        "id": user.pk,
        "username": user.username,
        "email": user.email,
        "lastLogin": user.last_login,
        "minStudyLength": info.get("minDuration"),
        "maxStudyLength": info.get("maxDuration"),
    }


class UserProfilesView(AdminView):
    def get(self, request):
        query = ProfileQuery(data=request.query_params)
        query.is_valid(raise_exception=True)
        data = query.validated_data
        queryset = matching_profiles(data, mail_only=data["mailOnly"])
        if data.get("search"):
            queryset = queryset.filter(Q(user__username__icontains=data["search"]) | Q(user__email__icontains=data["search"]))
        paginator = ListPagination()
        rows = [profile_row(profile) for profile in paginator.paginate_queryset(queryset, request, view=self)]
        return paginator.get_paginated_response(rows)


class ApplicationInput(serializers.Serializer):
    agencyName = serializers.CharField(max_length=160)
    socialCreditCode = serializers.RegexField(r"^[0-9A-Za-z]{18}$")
    address = serializers.CharField(max_length=240)
    contactPerson = serializers.CharField(max_length=80)
    contactPhone = serializers.CharField(max_length=40)
    email = serializers.EmailField()
    serviceCountries = serializers.ListField(child=serializers.CharField(max_length=50), allow_empty=False, max_length=30)
    serviceItems = serializers.ListField(child=serializers.CharField(max_length=80), allow_empty=False, max_length=30)
    description = serializers.CharField(max_length=3000, allow_blank=True, required=False, default="")
    agreement = serializers.BooleanField()
    businessLicense = serializers.FileField(write_only=True)
    idCard = serializers.FileField(write_only=True)
    educationCert = serializers.FileField(write_only=True)

    def validate_agreement(self, value):
        if not value:
            raise serializers.ValidationError("请先确认入驻声明。")
        return value


application_files = {
    "businessLicense": "business_license",
    "idCard": "identity",
    "educationCert": "education_certificate",
}


def document(upload):
    if upload.size > 10_000_000:
        raise serializers.ValidationError("每份材料不能超过 10 MB。")
    data = upload.read()
    if data.startswith(b"%PDF-") and b"%%EOF" in data[-2048:]:
        return data, "pdf"
    try:
        with Image.open(BytesIO(data)) as image:
            if image.format not in {"JPEG", "PNG"} or image.width * image.height > 20_000_000:
                raise ValueError
            extension = "jpg" if image.format == "JPEG" else "png"
            image.verify()
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError) as exc:
        raise serializers.ValidationError("请提交有效的 JPG、PNG 或 PDF 材料。") from exc
    return data, extension


class AgencyApplicationView(AccountView):
    throttle_scope = "application"
    parser_classes = [MultiPartParser]

    def get(self, request):
        applications = AgencyApplication.objects.filter(owner=request.user).order_by("-created_at")
        return Response(list(applications.values("id", "name", "status", "created_at")))

    def post(self, request):
        data = read_input(ApplicationInput, request)
        code = data.pop("socialCreditCode").upper()
        name = data.pop("agencyName")
        email = data.pop("email")
        data.pop("agreement")
        existing = AgencyApplication.objects.filter(credit_code=code).values("id", "owner_id", "status").first()
        if existing and existing["status"] != AgencyApplication.Status.REJECTED:
            if existing["owner_id"] == request.user.pk and existing["status"] == AgencyApplication.Status.PENDING:
                return Response({"id": existing["id"], "status": existing["status"]})
            raise ValidationError("该机构已有申请记录。")
        attachments, extensions = {}, {}
        for field, column in application_files.items():
            try:
                attachments[column], extensions[column] = document(data.pop(field))
            except serializers.ValidationError as exc:
                raise serializers.ValidationError({field: exc.detail}) from exc
        data["extensions"] = extensions
        try:
            with transaction.atomic():
                if existing:
                    application = AgencyApplication.objects.select_for_update().only("id", "owner_id", "status").get(pk=existing["id"])
                    if application.owner_id != request.user.pk or application.status != AgencyApplication.Status.REJECTED:
                        raise ValidationError("该机构已有申请记录。")
                    for field, value in attachments.items():
                        setattr(application, field, value)
                    application.name, application.email, application.details = name, email, data
                    application.status = AgencyApplication.Status.PENDING
                    application.save(update_fields=[*attachments, "name", "email", "details", "status"])
                else:
                    application = AgencyApplication.objects.create(
                        owner=request.user, credit_code=code, name=name, email=email, details=data, **attachments
                    )
        except IntegrityError as exc:
            raise ValidationError("该机构已有申请记录。") from exc
        return Response({"id": application.pk, "status": application.status}, status=status.HTTP_201_CREATED)


class MailInput(serializers.Serializer):
    requestId = serializers.UUIDField()
    subject = serializers.CharField(max_length=120)
    body = serializers.CharField(max_length=12_000)
    filters = AudienceInput(required=False, default=dict)
    expectedCount = serializers.IntegerField(min_value=0, required=False)
    testEmail = serializers.EmailField(required=False)

    def validate_subject(self, value):
        if "\r" in value or "\n" in value:
            raise serializers.ValidationError("邮件主题必须为单行。")
        return value


def render_mail(template, row, *, escape_markdown=False):
    def substitute(match):
        key = match[1]
        if key not in mail_variables:
            return match[0]
        value = " ".join(force_str(row.get(key) or "未填写").splitlines())
        return markdown_punctuation.sub(r"\\\1", value) if escape_markdown else value
    return template_variable.sub(substitute, template)


def mail_result(batch):
    return {key: getattr(batch, key) for key in ("total", "sent", "failed", "finished")}


class AgencyMailView(AdminView):
    throttle_scope = "agency_mail"

    def get(self, request):
        return Response({"smtpConfigured": bool(settings.EMAIL_HOST)})

    def post(self, request):
        data = read_input(MailInput, request)
        request_id = data["requestId"]
        previous = AgencyMailBatch.objects.filter(request_id=request_id, owner=request.user).first()
        if previous:
            return Response(mail_result(previous))
        if not settings.EMAIL_HOST:
            raise ServiceUnavailable("请先配置 SMTP 发件服务。")
        test_email = data.get("testEmail")
        queryset = matching_profiles(data["filters"], mail_only=True)
        if test_email:
            if test_email.casefold() != request.user.email.casefold():
                raise ValidationError("测试邮件只能发送到当前管理员的账号邮箱。")
            targets = [(test_email, profile_row(sample) if (sample := queryset.first()) else {"username": request.user.username})]
        else:
            targets = [(profile.user.email, profile_row(profile)) for profile in queryset]
            if not targets or len(targets) != data.get("expectedCount"):
                raise ValidationError("订阅用户范围已变化，请重新筛选并确认人数。")
        try:
            with transaction.atomic():
                batch, created = AgencyMailBatch.objects.get_or_create(
                    request_id=request_id,
                    defaults={"owner": request.user, "subject": data["subject"], "total": len(targets), "is_test": bool(test_email)},
                )
        except IntegrityError as exc:
            raise ValidationError("发送编号已使用，请刷新页面。") from exc
        if batch.owner_id != request.user.pk:
            raise ValidationError("发送编号已使用，请刷新页面。")
        if not created:
            return Response(mail_result(batch))

        mail_connection = get_connection()
        try:
            mail_connection.open()
            for email, row in targets:
                subject = render_mail(data["subject"], row)[:200]
                plain = render_mail(data["body"], row)
                html = markdown.render(render_mail(data["body"], row, escape_markdown=True))
                message = EmailMultiAlternatives(subject, plain, settings.DEFAULT_FROM_EMAIL, [email], connection=mail_connection)
                message.attach_alternative(html, "text/html")
                try:
                    if message.send() == 1:
                        batch.sent += 1
                    else:
                        batch.failed += 1
                except (OSError, ValueError):
                    batch.failed += 1
                    logger.warning("Agency mail delivery failed for batch %s", batch.pk)
                batch.save(update_fields=["sent", "failed"])
        except (OSError, ValueError):
            logger.warning("Unable to connect to SMTP for batch %s", batch.pk)
        finally:
            try:
                mail_connection.close()
            except OSError:
                logger.warning("Unable to close SMTP connection for batch %s", batch.pk)
            batch.failed = batch.total - batch.sent
            batch.finished = True
            batch.save(update_fields=["failed", "finished"])
        return Response(mail_result(batch))


class AdminOverviewView(AdminView):
    def get(self, request):
        today = timezone.localdate()
        dates = [today - timedelta(days=offset) for offset in range(6, -1, -1)]
        daily = dict(User.objects.filter(date_joined__date__gte=dates[0])
                     .annotate(day=TruncDate("date_joined")).values_list("day")
                     .annotate(total=Count("id")).values_list("day", "total"))
        health_started = perf_counter()
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        database_ms = round((perf_counter() - health_started) * 1000, 1)
        memory = psutil.virtual_memory()
        return Response({
            "registration": [{"date": day.isoformat(), "count": daily.get(day, 0)} for day in dates],
            "averageGpa": Course.objects.aggregate(mean=Avg("gpa"))["mean"],
            "pendingApplications": AgencyApplication.objects.filter(status=AgencyApplication.Status.PENDING).count(),
            "recentMail": list(AgencyMailBatch.objects.order_by("-created_at").values(
                "id", "total", "sent", "failed", "finished", "is_test", "created_at"
            )[:10]),
            "system": {"cpu": psutil.cpu_percent(interval=0.1), "memory": memory.percent, "databaseMs": database_ms},
            "sampledAt": timezone.now(),
        })
