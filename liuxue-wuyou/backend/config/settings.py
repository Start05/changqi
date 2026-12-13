import os
import secrets
from datetime import timedelta
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent


def load_env_file(path):
    """把项目根目录下的 .env 读进环境变量，已存在的真实环境变量优先。"""
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip("\"'")
        if key:
            os.environ.setdefault(key, value)


load_env_file(BASE_DIR / ".env")

# 本机 python.org 安装默认没有根证书：显式指定后 urllib（AI 接口）和
# smtplib（Django 邮件后端）的 HTTPS 校验才能通过。
_ca_bundle = os.getenv("AI_CA_BUNDLE") or "/etc/ssl/cert.pem"
if os.path.isfile(_ca_bundle):
    os.environ.setdefault("SSL_CERT_FILE", _ca_bundle)

DEBUG = os.getenv("DJANGO_DEBUG", "1") == "1"
SECRET_KEY = os.getenv("DJANGO_SECRET_KEY")
if not SECRET_KEY:
    if not DEBUG:
        raise ImproperlyConfigured("DJANGO_SECRET_KEY must be configured.")
    SECRET_KEY = secrets.token_urlsafe(48)

ALLOWED_HOSTS = [
    host.strip()
    for host in os.getenv("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1,[::1]").split(",")
    if host.strip()
]
CORS_ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173",
    ).split(",")
    if origin.strip()
]
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "corsheaders",
    "rest_framework",
    "rest_framework.authtoken",
    "study",
]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "study.responses.ApiErrorMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    }
]
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.mysql",
        "NAME": os.getenv("MYSQL_DATABASE", "study_abroad"),
        "USER": os.getenv("MYSQL_USER", "root"),
        "PASSWORD": os.getenv("MYSQL_PASSWORD", ""),
        "HOST": os.getenv("MYSQL_HOST", "127.0.0.1"),
        "PORT": os.getenv("MYSQL_PORT", "3306"),
        "OPTIONS": {
            "charset": "utf8mb4",
            "init_command": "SET sql_mode='STRICT_TRANS_TABLES'",
        },
    }
}
AUTH_USER_MODEL = "study.User"
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]
LANGUAGE_CODE = "zh-hans"
TIME_ZONE = "Asia/Shanghai"
USE_I18N = True
USE_TZ = True
STATIC_URL = "/static/"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
EMAIL_HOST = os.getenv("SMTP_HOST", "")
EMAIL_PORT = int(os.getenv("SMTP_PORT", "587"))
EMAIL_HOST_USER = os.getenv("SMTP_USERNAME", "")
EMAIL_HOST_PASSWORD = os.getenv("SMTP_PASSWORD", "")
EMAIL_USE_SSL = os.getenv("SMTP_SSL", "0") == "1"
EMAIL_USE_TLS = os.getenv("SMTP_TLS", "0" if EMAIL_USE_SSL else "1") == "1"
if not DEBUG and not EMAIL_HOST:
    raise ImproperlyConfigured("SMTP_HOST must be configured.")
EMAIL_BACKEND = (
    "django.core.mail.backends.smtp.EmailBackend"
    if EMAIL_HOST
    else "django.core.mail.backends.filebased.EmailBackend"
)
EMAIL_FILE_PATH = BASE_DIR / ".runtime" / "mail"
EMAIL_TIMEOUT = 20
DEFAULT_FROM_EMAIL = os.getenv("SMTP_FROM", EMAIL_HOST_USER or "noreply@example.invalid")

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
        "rest_framework.authentication.TokenAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_PAGINATION_CLASS": "study.pagination.ListPagination",
    "DEFAULT_THROTTLE_RATES": {
        "captcha": "30/min",
        "login": "12/min",
        "registration": "12/hour",
        "email": "6/hour",
        "reset": "12/hour",
        "ai": "15/min",
        "application": "12/hour",
        "agency_mail": "12/hour",
        "export": "30/hour",
    },
    "EXCEPTION_HANDLER": "study.responses.handle_exception",
}

# JWT：登录返回 access/refresh，前端用 Bearer 访问；保留 Token 认证兼容旧会话。
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=8),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=14),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": False,
    "UPDATE_LAST_LOGIN": False,
    "AUTH_HEADER_TYPES": ("Bearer",),
}

AI_API_URL = os.getenv("AI_API_URL", "https://ws-81lh73l2632nto1v.cn-beijing.maas.aliyuncs.com/compatible-mode/v1/chat/completions")
AI_API_KEY = os.getenv("AI_API_KEY", "")
AI_MODELS = {
    0: os.getenv("AI_QUICK_MODEL", "deepseek-v4.1-flash-1017"),
    1: os.getenv("AI_ADVANCED_MODEL", "deepseek-v4.1-flash-1017"),
    2: os.getenv("AI_BEST_MODEL", "deepseek-v4.1-flash-1017"),
}
AI_VISION_MODEL = os.getenv("AI_VISION_MODEL", "qwen3-vl-plus")
AI_MAX_TOKENS = int(os.getenv("AI_MAX_TOKENS", "8192"))
AI_TIMEOUT = int(os.getenv("AI_TIMEOUT", "120"))
# 部分本机 Python 安装没有内置 CA 证书，允许通过环境变量指定根证书文件。
AI_CA_BUNDLE = os.getenv("AI_CA_BUNDLE", "")
