from decimal import Decimal

from django.db import transaction
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.generics import ListAPIView
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AiRecord, Course, PreferredSchool, Semester, User
from .responses import EnvelopeMixin
from .serializers import CourseSerializer, PreferredSchoolSerializer, SemesterSerializer, UserSerializer


class SemesterViewSet(EnvelopeMixin, viewsets.ModelViewSet):
    serializer_class = SemesterSerializer

    def get_queryset(self):
        return Semester.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class CourseViewSet(EnvelopeMixin, viewsets.ModelViewSet):
    serializer_class = CourseSerializer

    def get_queryset(self):
        queryset = Course.objects.filter(semester__owner=self.request.user)
        semester_id = self.request.query_params.get("semester")
        if semester_id is not None:
            if not semester_id.isdecimal() or len(semester_id) > 18:
                return queryset.none()
            queryset = queryset.filter(semester_id=semester_id)
        return queryset

    @action(detail=False, methods=["post"])
    @transaction.atomic
    def bulk(self, request):
        serializer = self.get_serializer(data=request.data, many=True, allow_empty=False, max_length=100)
        serializer.is_valid(raise_exception=True)
        courses = [Course(**item) for item in serializer.validated_data]
        Course.objects.bulk_create(courses)
        return Response(self.get_serializer(courses, many=True).data, status=status.HTTP_201_CREATED)


class PreferredSchoolViewSet(EnvelopeMixin, viewsets.ModelViewSet):
    serializer_class = PreferredSchoolSerializer

    def get_queryset(self):
        return PreferredSchool.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


def weighted_average(courses, field):
    total = sum((course.credits for course in courses), Decimal(0))
    return round(sum((course.credits * getattr(course, field) for course in courses), Decimal(0)) / total, 2) if total else Decimal(0)


class GpaView(EnvelopeMixin, APIView):
    def get(self, request):
        semesters = Semester.objects.filter(owner=request.user).prefetch_related("courses")
        semester_data = []
        all_courses = []
        for semester in semesters:
            courses = list(semester.courses.all())
            all_courses.extend(courses)
            semester_data.append({
                "id": semester.id,
                "label": semester.label,
                "gpa": float(weighted_average(courses, "gpa")),
                "courses": CourseSerializer(courses, many=True).data,
            })
        return Response({
            "gpa": float(weighted_average(all_courses, "gpa")),
            "averageScore": float(weighted_average(all_courses, "score")),
            "courseCount": len(all_courses),
            "semesters": semester_data,
        })


class AdminUsersView(EnvelopeMixin, ListAPIView):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = UserSerializer

    def get_queryset(self):
        return User.objects.order_by("-date_joined", "-id")


class AdminSummaryView(EnvelopeMixin, APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        users = User.objects.aggregate(
            total=Count("pk"),
            active=Count("pk", filter=Q(is_active=True)),
        )
        return Response({
            "users": users["total"],
            "activeUsers": users["active"],
            "semesters": Semester.objects.count(),
            "courses": Course.objects.count(),
            "preferredSchools": PreferredSchool.objects.count(),
            "plans": AiRecord.objects.filter(kind="plan").count(),
        })


class AdminUserView(EnvelopeMixin, APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        return Response(UserSerializer(user).data)
