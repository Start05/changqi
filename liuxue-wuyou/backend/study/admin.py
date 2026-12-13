from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from django.http import Http404, HttpResponse
from django.urls import path, reverse
from django.utils.html import format_html_join

from .models import AgencyApplication, AgencyMailBatch, AiRecord, Course, PreferredSchool, Profile, Semester, User


@admin.register(User)
class StudyUserAdmin(UserAdmin):
    fieldsets = (*UserAdmin.fieldsets, ("留学无忧", {"fields": ("nickname",)}))
    add_fieldsets = (
        ("账号", {"fields": ("username", "email", "nickname", "password1", "password2")}),
    )


admin.site.register([Profile, Semester, Course, PreferredSchool, AiRecord])

@admin.register(AgencyApplication)
class AgencyApplicationAdmin(admin.ModelAdmin):
    list_display = ("name", "credit_code", "email", "status", "created_at")
    list_filter = ("status",)
    search_fields = ("name", "credit_code", "email")
    fields = ("owner", "name", "credit_code", "email", "details", "attachments", "status", "created_at")
    readonly_fields = ("owner", "name", "credit_code", "email", "details", "attachments", "created_at")
    documents = {
        "business_license": "营业执照",
        "identity": "法人身份证明",
        "education_certificate": "教育备案证明",
    }

    def get_queryset(self, request):
        return super().get_queryset(request).defer(*self.documents)

    def has_add_permission(self, request):
        return False

    @admin.display(description="申请材料")
    def attachments(self, application):
        return format_html_join(
            " · ", '<a href="{}">{}</a>',
            ((reverse("admin:study_agencyapplication_document", args=[application.pk, key]), label)
             for key, label in self.documents.items()),
        )

    def get_urls(self):
        return [
            path("<int:object_id>/document/<str:document>/",
                 self.admin_site.admin_view(self.download_document),
                 name="study_agencyapplication_document"),
            *super().get_urls(),
        ]

    def download_document(self, request, object_id, document):
        application = self.get_object(request, object_id)
        if not application or document not in self.documents or not self.has_view_or_change_permission(request, application):
            raise Http404
        extensions = application.details.get("extensions", {})
        extension = extensions.get(document, "bin")
        response = HttpResponse(bytes(getattr(application, document)), content_type="application/octet-stream")
        response["Content-Disposition"] = f'attachment; filename="application-{object_id}-{document}.{extension}"'
        response["X-Content-Type-Options"] = "nosniff"
        return response


@admin.register(AgencyMailBatch)
class AgencyMailBatchAdmin(admin.ModelAdmin):
    list_display = ("subject", "owner", "total", "sent", "failed", "finished", "created_at")
    list_filter = ("is_test", "finished")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
