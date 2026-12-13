from decimal import Decimal

from django.db import IntegrityError, transaction
from rest_framework import serializers

from .models import Course, PreferredSchool, Profile, Semester, User


def bounded_number(minimum, maximum, **kwargs):
    return serializers.DecimalField(
        max_digits=5, decimal_places=2, coerce_to_string=False,
        min_value=Decimal(minimum), max_value=Decimal(maximum), **kwargs,
    )


class UserSerializer(serializers.ModelSerializer):
    nickName = serializers.CharField(source="nickname", read_only=True)
    isAdmin = serializers.BooleanField(source="is_staff", read_only=True)
    isActive = serializers.BooleanField(source="is_active", read_only=True)
    joinedAt = serializers.DateTimeField(source="date_joined", read_only=True)

    class Meta:
        model = User
        fields = ("id", "username", "email", "nickName", "isAdmin", "isActive", "joinedAt")


class ProfileSerializer(serializers.ModelSerializer):
    nickName = serializers.CharField(source="user.nickname", max_length=80, required=False, allow_blank=True)
    targetGpa = bounded_number(0, 4, source="target_gpa")
    targetScore = bounded_number(0, 100, source="target_score")

    class Meta:
        model = Profile
        fields = ("nickName", "targetGpa", "targetScore")

    @transaction.atomic
    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        if "nickname" in user_data:
            instance.user.nickname = user_data["nickname"]
            instance.user.save(update_fields=["nickname"])
        for field, value in validated_data.items():
            setattr(instance, field, value)
        if validated_data:
            instance.save(update_fields=validated_data.keys())
        return instance


class SemesterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Semester
        fields = ("id", "label")

    def validate_label(self, label):
        queryset = Semester.objects.filter(owner=self.context["request"].user, label=label)
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)
        if queryset.exists():
            raise serializers.ValidationError("已有同名学期。")
        return label

    def save(self, **kwargs):
        try:
            with transaction.atomic():
                return super().save(**kwargs)
        except IntegrityError as exc:
            raise serializers.ValidationError({"label": "已有同名学期。"}) from exc


class CourseSerializer(serializers.ModelSerializer):
    semester = serializers.PrimaryKeyRelatedField(queryset=Semester.objects.none())
    credits = bounded_number("0.01", 100)
    score = bounded_number(0, 100)
    gpa = bounded_number(0, 4)

    class Meta:
        model = Course
        fields = ("id", "semester", "name", "code", "credits", "score", "grade", "gpa")

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            fields["semester"].queryset = Semester.objects.filter(owner=request.user)
        return fields


class PreferredSchoolSerializer(serializers.ModelSerializer):
    requiredGpa = bounded_number(0, 4, source="required_gpa")
    requiredScore = bounded_number(0, 100, source="required_score")

    class Meta:
        model = PreferredSchool
        fields = ("id", "country", "university", "program", "requiredGpa", "requiredScore")
