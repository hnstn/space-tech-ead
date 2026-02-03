from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from .models import User

@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    fieldsets = DjangoUserAdmin.fieldsets + (
        ("Google", {"fields": ("google_sub", "avatar_url")}),
    )
    list_display = ("username", "email", "first_name", "last_name", "google_sub", "is_staff")
    search_fields = ("username", "email", "google_sub")
