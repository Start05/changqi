from django.http import JsonResponse
from rest_framework.views import exception_handler


class EnvelopeMixin:
    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        if hasattr(response, "data") and 200 <= response.status_code < 300 and response.status_code != 204:
            response.data = {"success": True, "message": None, "data": response.data}
        return response


def _first_error(detail):
    if isinstance(detail, dict):
        for value in detail.values():
            if value:
                return _first_error(value)
    elif isinstance(detail, (list, tuple)) and detail:
        return _first_error(detail[0])
    elif detail:
        return str(detail)
    return "请求处理失败"


def handle_exception(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        response.data = {
            "success": False,
            "message": _first_error(response.data),
            "data": response.data,
        }
    return response


class ApiErrorMiddleware:
    """Keep framework-level error pages consistent with DRF error responses."""

    messages = {
        400: "请求参数有误。",
        403: "没有访问该资源的权限。",
        404: "接口不存在。",
        405: "不支持此请求方法。",
    }

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        status = response.status_code
        if (
            not request.path_info.startswith("/api/")
            or status < 400
            or response.get("Content-Type", "").split(";", 1)[0] == "application/json"
        ):
            return response

        message = self.messages.get(status, "服务器暂不可用。" if status >= 500 else "请求处理失败。")
        headers = {
            name: value
            for name, value in response.items()
            if name.lower() not in {"content-type", "content-length"}
        }
        return JsonResponse(
            {"success": False, "message": message, "data": None},
            status=status,
            headers=headers,
        )
