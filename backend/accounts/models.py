from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    google_sub = models.CharField(max_length=64, unique=True, null=True, blank=True)
    avatar_url = models.URLField(null=True, blank=True)
