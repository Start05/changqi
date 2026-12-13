from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    email = models.EmailField(unique=True)
    nickname = models.CharField(max_length=80, blank=True)


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="study_profile")
    target_gpa = models.DecimalField(max_digits=3, decimal_places=2, default="3.70")
    target_score = models.DecimalField(max_digits=5, decimal_places=2, default="90.00")
    recommendation_info = models.JSONField(default=dict, blank=True)
    audience_preferences = models.JSONField(default=dict, blank=True)
    marketing_opt_in = models.BooleanField(default=False)


class Semester(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="semesters")
    label = models.CharField(max_length=80)

    class Meta:
        ordering = ["id"]
        constraints = [models.UniqueConstraint(fields=["owner", "label"], name="unique_semester_label")]


class Course(models.Model):
    semester = models.ForeignKey(Semester, on_delete=models.CASCADE, related_name="courses")
    name = models.CharField(max_length=120)
    code = models.CharField(max_length=32, blank=True)
    credits = models.DecimalField(max_digits=5, decimal_places=2)
    score = models.DecimalField(max_digits=5, decimal_places=2)
    grade = models.CharField(max_length=8, blank=True)
    gpa = models.DecimalField(max_digits=3, decimal_places=2)

    class Meta:
        ordering = ["id"]


class PreferredSchool(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="preferred_schools")
    country = models.CharField(max_length=80)
    university = models.CharField(max_length=160)
    program = models.CharField(max_length=120, blank=True)
    required_gpa = models.DecimalField(max_digits=3, decimal_places=2)
    required_score = models.DecimalField(max_digits=5, decimal_places=2)

    class Meta:
        ordering = ["id"]


class AiRecord(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="ai_records")
    kind = models.CharField(max_length=32)
    result = models.JSONField()
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["owner", "kind"], name="unique_ai_record_kind")]


class ImageChallenge(models.Model):
    key = models.CharField(max_length=64, unique=True)
    digest = models.CharField(max_length=64)
    expires_at = models.DateTimeField(db_index=True)


class EmailChallenge(models.Model):
    email = models.EmailField()
    purpose = models.CharField(max_length=16)
    digest = models.CharField(max_length=128)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(db_index=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["email", "purpose"], name="unique_email_challenge")]

class AgencyApplication(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "待审核"
        APPROVED = "approved", "已通过"
        REJECTED = "rejected", "未通过"

    owner = models.ForeignKey(User, on_delete=models.PROTECT)
    name = models.CharField(max_length=160)
    credit_code = models.CharField(max_length=18, unique=True)
    email = models.EmailField()
    details = models.JSONField()
    business_license = models.BinaryField()
    identity = models.BinaryField()
    education_certificate = models.BinaryField()
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)


class AgencyMailBatch(models.Model):
    request_id = models.UUIDField(unique=True)
    owner = models.ForeignKey(User, on_delete=models.PROTECT)
    subject = models.CharField(max_length=200)
    total = models.PositiveIntegerField()
    sent = models.PositiveIntegerField(default=0)
    failed = models.PositiveIntegerField(default=0)
    finished = models.BooleanField(default=False)
    is_test = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
