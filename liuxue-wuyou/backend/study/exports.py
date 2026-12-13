"""Excel 导出：推荐院校、AI 建议。

导出内容由前端把当前页面上的结果 POST 过来，服务端只负责格式化成
带表头样式、冻结首行、自动筛选的 .xlsx，避免把大段 AI 文本塞进数据库。
"""

from datetime import datetime
from io import BytesIO
from urllib.parse import quote

from django.http import HttpResponse
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from rest_framework import serializers

from .accounts import AccountView, read_input

HEADER_FILL = PatternFill("solid", fgColor="DBEAFE")
HEADER_FONT = Font(bold=True, color="1E3A8A", size=11)
THIN = Side(style="thin", color="E2E8F0")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)


def make_workbook(sheet_title, headers, rows, widths):
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = sheet_title[:31]
    sheet.append(headers)
    for row in rows:
        sheet.append(row)
    for cell in sheet[1]:
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.border = BORDER
        cell.alignment = Alignment(horizontal="center", vertical="center")
    for index, width in enumerate(widths, start=1):
        sheet.column_dimensions[get_column_letter(index)].width = width
    for row in sheet.iter_rows(min_row=2):
        for cell in row:
            cell.border = BORDER
            cell.alignment = Alignment(vertical="top", wrap_text=True)
    sheet.freeze_panes = "A2"
    sheet.auto_filter.ref = sheet.dimensions
    return workbook


def workbook_response(workbook, filename):
    buffer = BytesIO()
    workbook.save(buffer)
    response = HttpResponse(
        buffer.getvalue(),
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )
    response["Content-Disposition"] = "attachment; filename*=UTF-8''" + quote(filename)
    return response


class SchoolRow(serializers.Serializer):
    chineseName = serializers.CharField(max_length=160)
    englishName = serializers.CharField(max_length=160, required=False, allow_blank=True, default="")
    score = serializers.FloatField(required=False, allow_null=True)
    gpa = serializers.FloatField(required=False, allow_null=True)
    reason = serializers.CharField(max_length=3000, required=False, allow_blank=True, default="")


class SchoolExportInput(serializers.Serializer):
    country = serializers.CharField(max_length=80, required=False, allow_blank=True, default="")
    schools = SchoolRow(many=True)

    def validate_schools(self, value):
        if not value:
            raise serializers.ValidationError("当前没有可导出的院校。")
        if len(value) > 100:
            raise serializers.ValidationError("一次最多导出 100 所院校。")
        return value


class ExportSchoolsView(AccountView):
    """导出当前国家下的 AI 推荐院校。"""

    throttle_scope = "export"

    def post(self, request):
        data = read_input(SchoolExportInput, request)
        country = data["country"]
        rows = [
            [
                country,
                item["chineseName"],
                item.get("englishName") or "",
                item.get("score"),
                item.get("gpa"),
                item.get("reason") or "",
            ]
            for item in data["schools"]
        ]
        workbook = make_workbook(
            "推荐院校",
            ["国家/地区", "院校", "英文名", "匹配度", "建议GPA", "推荐理由"],
            rows,
            [14, 28, 32, 10, 10, 70],
        )
        stamp = datetime.now().strftime("%Y%m%d")
        return workbook_response(workbook, f"{country or '留学'}推荐院校-{stamp}.xlsx")


class AdviceItem(serializers.Serializer):
    title = serializers.CharField(max_length=160)
    content = serializers.CharField(max_length=5000, allow_blank=True, default="")


class AdviceExportInput(serializers.Serializer):
    title = serializers.CharField(max_length=160, required=False, allow_blank=True, default="AI 建议")
    items = AdviceItem(many=True)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("当前没有可导出的 AI 建议。")
        if len(value) > 200:
            raise serializers.ValidationError("一次最多导出 200 条建议。")
        return value


class ExportAdviceView(AccountView):
    """导出 AI 建议（绩点分析、规划建议等）。"""

    throttle_scope = "export"

    def post(self, request):
        data = read_input(AdviceExportInput, request)
        rows = [[item["title"], item["content"]] for item in data["items"]]
        workbook = make_workbook(
            "AI 建议",
            ["模块", "内容"],
            rows,
            [28, 100],
        )
        stamp = datetime.now().strftime("%Y%m%d")
        return workbook_response(workbook, f"{data['title'] or 'AI建议'}-{stamp}.xlsx")
