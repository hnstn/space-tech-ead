from django.urls import path
from .views import (
    HealthView, HomeView, CourseListView, CourseDetailView,
    EnrollView, CourseStatusView, MeView, CompleteLessonView
)

urlpatterns = [
    path("health/", HealthView.as_view()),
    path("home/", HomeView.as_view()),
    path("courses/", CourseListView.as_view()),
    path("courses/<int:pk>/", CourseDetailView.as_view()),
    path("courses/<int:course_id>/enroll/", EnrollView.as_view()),
    path("courses/<int:course_id>/status/", CourseStatusView.as_view()),
    path("me/", MeView.as_view()),
    path("lessons/<int:lesson_id>/complete/", CompleteLessonView.as_view()),
]
