from django.urls import include, path
from rest_framework.routers import SimpleRouter

from . import accounts, ai, exports, operations, views

router = SimpleRouter()
router.register("semesters", views.SemesterViewSet, basename="semester")
router.register("courses", views.CourseViewSet, basename="course")
router.register("preferred-schools", views.PreferredSchoolViewSet, basename="preferred-school")

urlpatterns = [
    path("auth/image-captcha/", accounts.ImageCaptchaView.as_view()),
    path("auth/registration-code/", accounts.SendCodeView.as_view()),
    path("auth/register/", accounts.RegisterView.as_view()),
    path("auth/login/", accounts.LoginView.as_view()),
    path("auth/logout/", accounts.LogoutView.as_view()),
    path("auth/refresh/", accounts.RefreshTokenView.as_view()),
    path("auth/me/", accounts.MeView.as_view()),
    path("auth/change-password/", accounts.ChangePasswordView.as_view()),
    path("auth/reset-code/", accounts.SendCodeView.as_view(purpose="reset")),
    path("auth/reset-password/", accounts.ResetPasswordView.as_view()),
    path("auth/preferences/", operations.PreferencesView.as_view()),
    path("agencies/applications/", operations.AgencyApplicationView.as_view()),
    path("admin/user-profiles/", operations.UserProfilesView.as_view()),
    path("admin/overview/", operations.AdminOverviewView.as_view()),
    path("admin/agency-mail/", operations.AgencyMailView.as_view()),
    path("export/schools/", exports.ExportSchoolsView.as_view()),
    path("export/advice/", exports.ExportAdviceView.as_view()),
    path("gpa/", views.GpaView.as_view()),
    path("ai/questions/", ai.QuestionView.as_view()),
    path("ai/nations/", ai.NationsView.as_view()),
    path("ai/schools/", ai.SchoolsView.as_view()),
    path("ai/gpa-suggestions/", ai.GpaSuggestionView.as_view()),
    path("ai/plans/", ai.PlanView.as_view()),
    path("ai/transcripts/", ai.TranscriptView.as_view()),
    path("admin/summary/", views.AdminSummaryView.as_view()),
    path("admin/users/", views.AdminUsersView.as_view()),
    path("admin/users/<int:pk>/", views.AdminUserView.as_view()),
    path("", include(router.urls)),
]
