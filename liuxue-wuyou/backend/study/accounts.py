import base64
import math
import secrets
from datetime import timedelta
from io import BytesIO

from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import update_last_login
from django.contrib.auth.hashers import check_password, make_password
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.mail import send_mail
from django.db import IntegrityError, transaction
from django.utils import timezone
from django.utils.crypto import constant_time_compare, salted_hmac
from PIL import Image, ImageDraw, ImageFont
from rest_framework import serializers, status
from rest_framework.authtoken.models import Token
from rest_framework.exceptions import APIException, AuthenticationFailed, Throttled, ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

from .models import EmailChallenge, ImageChallenge, Profile, User
from .responses import EnvelopeMixin
from .serializers import ProfileSerializer, UserSerializer


class ServiceUnavailable(APIException):
    status_code = 503
    default_detail = "服务暂时不可用，请稍后再试。"


class AccountView(EnvelopeMixin, APIView):
    throttle_classes = [ScopedRateThrottle]


class PublicAccountView(AccountView):
    permission_classes = [AllowAny]
    authentication_classes = []


def public_code():
    return f"{secrets.randbelow(1_000_000):06d}"


def normalize_email(value):
    return value.strip().lower()


def check_new_password(password, user):
    try:
        validate_password(password, user)
    except DjangoValidationError as exc:
        raise ValidationError({"password": exc.messages}) from exc


def read_input(serializer_class, request):
    serializer = serializer_class(data=request.data)
    serializer.is_valid(raise_exception=True)
    return serializer.validated_data


def image_digest(key, code):
    return salted_hmac("study.image-challenge", f"{key}:{code}", algorithm="sha256").hexdigest()


class ImageCaptchaView(PublicAccountView):
    throttle_scope = "captcha"

    def get(self, request):
        key = secrets.token_urlsafe(24)
        code = public_code()
        now = timezone.now()
        ImageChallenge.objects.filter(expires_at__lte=now).delete()
        ImageChallenge.objects.create(
            key=key, digest=image_digest(key, code), expires_at=now + timedelta(minutes=4)
        )
        image = Image.new("RGB", (132, 50), "#f5f3ff")
        draw = ImageDraw.Draw(image)
        for _ in range(12):
            draw.line(((secrets.randbelow(132), 0), (secrets.randbelow(132), 50)), fill="#c4b5fd")
        draw.text((66, 24), code, fill="#312e81", font=ImageFont.load_default(size=27), anchor="mm")
        buffer = BytesIO()
        image.save(buffer, format="PNG")
        return Response({"id": key, "imageBase64": base64.b64encode(buffer.getvalue()).decode("ascii")})


class EmailInput(serializers.Serializer):
    emailAddress = serializers.EmailField()
    imageCaptchaId = serializers.CharField(max_length=64)
    imageCaptchaCode = serializers.RegexField(r"^\d{6}$")

    def validate_emailAddress(self, value):
        return normalize_email(value)


@transaction.atomic
def check_image(key, code):
    challenge = ImageChallenge.objects.select_for_update().filter(key=key).first()
    if not challenge:
        return False
    challenge.delete()
    return challenge.expires_at > timezone.now() and constant_time_compare(
        challenge.digest, image_digest(key, code)
    )


def dev_email_mode():
    """本地开发（DEBUG + 邮件落盘）时，把验证码直接回给前端，省得去翻 .runtime/mail。"""
    return settings.DEBUG and settings.EMAIL_BACKEND.endswith("filebased.EmailBackend")


def deliver_code(email, purpose):
    code = public_code()
    now = timezone.now()
    with transaction.atomic():
        challenge, created = EmailChallenge.objects.select_for_update().get_or_create(
            email=email, purpose=purpose, defaults={"expires_at": now + timedelta(minutes=10), "digest": ""}
        )
        if not created:
            elapsed = (now - challenge.created_at).total_seconds()
            if elapsed < 60:
                raise Throttled(wait=math.ceil(60 - elapsed), detail="请稍后重新发送验证码。")
        challenge.digest = make_password(code)
        challenge.created_at = now
        challenge.expires_at = now + timedelta(minutes=10)
        challenge.save(update_fields=["digest", "created_at", "expires_at"])
        action = "注册" if purpose == "register" else "重置密码"
        try:
            count = send_mail(
                f"留学无忧{action}验证码",
                f"你的{action}验证码是 {code}，10 分钟内有效。",
                settings.DEFAULT_FROM_EMAIL,
                [email],
            )
        except (OSError, ValueError) as exc:
            raise ServiceUnavailable("邮件发送失败，请检查邮件服务后重试。") from exc
        if count != 1:
            raise ServiceUnavailable("邮件未发送，请稍后重试。")
        return code


class SendCodeView(PublicAccountView):
    throttle_scope = "email"
    purpose = "register"

    def post(self, request):
        payload = read_input(EmailInput, request)
        if not check_image(payload["imageCaptchaId"], payload["imageCaptchaCode"]):
            raise ValidationError({"imageCaptchaCode": "图形验证码有误或已过期，请刷新。"})
        email = payload["emailAddress"]
        exists = User.objects.filter(email=email, is_active=True).exists()
        code = None
        if self.purpose == "register":
            if User.objects.filter(email=email).exists():
                raise ValidationError({"emailAddress": "该邮箱已注册，请直接登录或找回密码。"})
            code = deliver_code(email, self.purpose)
        elif exists:
            try:
                code = deliver_code(email, self.purpose)
            except Throttled:
                # The public reset result should be the same for existing and unknown accounts.
                pass
        if code and dev_email_mode():
            return Response({"devCode": code})
        return Response(True)


class PasswordInput(serializers.Serializer):
    password = serializers.CharField(min_length=8, max_length=128, trim_whitespace=False, write_only=True)


class EmailCodeInput(PasswordInput):
    emailAddress = serializers.EmailField()
    emailCaptchaCode = serializers.RegexField(r"^\d{6}$")

    def validate_emailAddress(self, value):
        return normalize_email(value)


class RegistrationInput(EmailCodeInput):
    nickName = serializers.CharField(max_length=80)
    username = serializers.RegexField(r"^[A-Za-z0-9]{4,30}$")


def claim_email_code(email, purpose, code):
    challenge = EmailChallenge.objects.select_for_update().filter(email=email, purpose=purpose).first()
    if not challenge or challenge.expires_at <= timezone.now() or not check_password(code, challenge.digest):
        raise ValidationError({"emailCaptchaCode": "邮件验证码错误或已过期。"})
    challenge.delete()


class RegisterView(PublicAccountView):
    throttle_scope = "registration"

    def post(self, request):
        payload = read_input(RegistrationInput, request)
        email = payload["emailAddress"]
        user = User(username=payload["username"], email=email, nickname=payload["nickName"])
        check_new_password(payload["password"], user)
        user.set_password(payload["password"])
        try:
            with transaction.atomic():
                claim_email_code(email, "register", payload["emailCaptchaCode"])
                user.save(force_insert=True)
                Profile.objects.create(user=user)
        except IntegrityError as exc:
            raise ValidationError({"username": "该邮箱或用户名已注册。"}) from exc
        return Response(True, status=status.HTTP_201_CREATED)


class LoginInput(serializers.Serializer):
    username = serializers.CharField(max_length=254)
    password = serializers.CharField(max_length=128, trim_whitespace=False, write_only=True)


class LoginView(PublicAccountView):
    throttle_scope = "login"

    def get_authenticate_header(self, request):
        return "Bearer"

    def post(self, request):
        payload = read_input(LoginInput, request)
        identity = payload["username"]
        if "@" in identity:
            identity = User.objects.filter(email=identity.lower()).values_list("username", flat=True).first() or identity
        user = authenticate(request=request, username=identity, password=payload["password"])
        if user is None:
            raise AuthenticationFailed("邮箱、用户名或密码错误。")
        update_last_login(None, user)
        token, _ = Token.objects.get_or_create(user=user)
        refresh = RefreshToken.for_user(user)
        return Response({
            **UserSerializer(user).data,
            "token": token.key,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "tokenType": "Bearer",
        })


class RefreshTokenView(TokenRefreshView):
    """公开的 refresh 接口：用 refresh 换新的 access（开启轮换时同时返回新 refresh）。"""

    permission_classes = [AllowAny]
    authentication_classes = []


class MeView(AccountView):
    def get(self, request):
        profile, _ = Profile.objects.get_or_create(user=request.user)
        return Response({**UserSerializer(request.user).data, **ProfileSerializer(profile).data})

    def patch(self, request):
        profile, _ = Profile.objects.get_or_create(user=request.user)
        serializer = ProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({**UserSerializer(request.user).data, **serializer.data})


class LogoutView(AccountView):
    def post(self, request):
        # Token 认证可以删除数据库记录；JWT 无状态，前端丢弃 token 即可。
        if hasattr(request.auth, "delete"):
            request.auth.delete()
        return Response(True)


class ChangePasswordInput(PasswordInput):
    currentPassword = serializers.CharField(max_length=128, trim_whitespace=False, write_only=True)


class ChangePasswordView(AccountView):
    throttle_scope = "reset"

    @transaction.atomic
    def post(self, request):
        payload = read_input(ChangePasswordInput, request)
        user = User.objects.select_for_update().get(pk=request.user.pk)
        if not user.check_password(payload["currentPassword"]):
            raise ValidationError({"currentPassword": "当前密码不正确。"})
        check_new_password(payload["password"], user)
        user.set_password(payload["password"])
        user.save(update_fields=["password"])
        Token.objects.filter(user=user).delete()
        return Response(True)


class ResetPasswordView(PublicAccountView):
    throttle_scope = "reset"

    @transaction.atomic
    def post(self, request):
        payload = read_input(EmailCodeInput, request)
        email = payload["emailAddress"]
        claim_email_code(email, "reset", payload["emailCaptchaCode"])
        user = User.objects.select_for_update().filter(email=email, is_active=True).first()
        if user is None:
            raise ValidationError({"emailCaptchaCode": "邮件验证码错误或已过期。"})
        check_new_password(payload["password"], user)
        user.set_password(payload["password"])
        user.save(update_fields=["password"])
        Token.objects.filter(user=user).delete()
        return Response(True)
