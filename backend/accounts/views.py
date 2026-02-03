from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

User = get_user_model()

class GoogleLoginView(APIView):
    authentication_classes = []
    permission_classes = []

    def post(self, request):
        token = request.data.get("credential")
        if not token:
            return Response({"detail": "credential is required"}, status=400)

        if not settings.GOOGLE_CLIENT_ID:
            return Response({"detail": "GOOGLE_CLIENT_ID not configured"}, status=500)

        try:
            info = id_token.verify_oauth2_token(
                token, google_requests.Request(), settings.GOOGLE_CLIENT_ID
            )
        except Exception:
            return Response({"detail": "invalid google token"}, status=401)

        sub = info.get("sub")
        email = info.get("email")
        name = info.get("name") or (email or "Usuário")
        picture = info.get("picture")

        if not sub or not email:
            return Response({"detail": "invalid token payload"}, status=401)

        user, created = User.objects.get_or_create(
            google_sub=sub,
            defaults={"username": email, "email": email, "first_name": name.split(" ")[0]},
        )
        if not created:
            user.email = email
        user.avatar_url = picture
        user.save()

        refresh = RefreshToken.for_user(user)
        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": {
                "id": user.id,
                "name": user.get_full_name() or user.username,
                "email": user.email,
                "avatar_url": user.avatar_url,
            }
        }, status=status.HTTP_200_OK)
