from rest_framework.views import APIView
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import News, Course, Enrollment, Lesson, LessonProgress
from .serializers import NewsSerializer, CourseSerializer, CourseDetailSerializer

class HealthView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        return Response({"ok": True}, status=status.HTTP_200_OK)

class HomeView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        news = News.objects.order_by("-created_at")[:6]
        featured = Course.objects.filter(featured=True).order_by("id")[:8]
        return Response({
            "news": NewsSerializer(news, many=True).data,
            "featured_courses": CourseSerializer(featured, many=True).data,
        })

class CourseListView(ListAPIView):
    authentication_classes = []
    permission_classes = []
    queryset = Course.objects.order_by("title")
    serializer_class = CourseSerializer

class CourseDetailView(RetrieveAPIView):
    authentication_classes = []
    permission_classes = []
    queryset = Course.objects.all()
    serializer_class = CourseDetailSerializer

class EnrollView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, course_id: int):
        enrollment, created = Enrollment.objects.get_or_create(
            user=request.user, course_id=course_id
        )
        return Response({"enrolled": True, "created": created}, status=status.HTTP_200_OK)

class CourseStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, course_id: int):
        enrolled = Enrollment.objects.filter(user=request.user, course_id=course_id).exists()
        total_lessons = Lesson.objects.filter(module__course_id=course_id).count()

        completed_ids = list(
            LessonProgress.objects.filter(
                user=request.user,
                completed=True,
                lesson__module__course_id=course_id,
            ).values_list("lesson_id", flat=True)
        )

        percent = 0 if total_lessons == 0 else round((len(completed_ids) / total_lessons) * 100)

        return Response({
            "enrolled": enrolled,
            "completed_lesson_ids": completed_ids,
            "progress": {"completed": len(completed_ids), "total": total_lessons, "percent": percent},
        }, status=status.HTTP_200_OK)

class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        enrollments = request.user.enrollments.select_related("course").all()
        data = []
        for e in enrollments:
            course = e.course
            lessons = Lesson.objects.filter(module__course=course).count()
            completed = LessonProgress.objects.filter(
                user=request.user, lesson__module__course=course, completed=True
            ).count()
            pct = 0 if lessons == 0 else round((completed / lessons) * 100)
            data.append({
                "course": CourseSerializer(course).data,
                "progress": {"completed": completed, "total": lessons, "percent": pct},
            })
        return Response({
            "user": {
                "id": request.user.id,
                "name": request.user.get_full_name() or request.user.username,
                "email": request.user.email,
                "avatar_url": request.user.avatar_url,
            },
            "enrollments": data,
        }, status=status.HTTP_200_OK)

class CompleteLessonView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, lesson_id: int):
        obj, _ = LessonProgress.objects.get_or_create(user=request.user, lesson_id=lesson_id)
        obj.completed = True
        obj.save()
        return Response({"ok": True}, status=status.HTTP_200_OK)
