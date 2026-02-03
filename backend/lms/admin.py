from django.contrib import admin
from .models import News, Course, Module, Lesson, Enrollment, LessonProgress

@admin.register(News)
class NewsAdmin(admin.ModelAdmin):
    list_display = ("title", "tag", "created_at")
    search_fields = ("title", "tag")

class LessonInline(admin.TabularInline):
    model = Lesson
    extra = 0

class ModuleInline(admin.TabularInline):
    model = Module
    extra = 0

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ("title", "level", "duration_hours", "featured")
    list_filter = ("featured", "level")
    search_fields = ("title",)

@admin.register(Module)
class ModuleAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "order")
    list_filter = ("course",)
    inlines = [LessonInline]

@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ("title", "module", "order")
    list_filter = ("module__course",)

@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ("user", "course", "created_at")
    list_filter = ("course",)

@admin.register(LessonProgress)
class LessonProgressAdmin(admin.ModelAdmin):
    list_display = ("user", "lesson", "completed", "updated_at")
    list_filter = ("completed", "lesson__module__course")
