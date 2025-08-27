from django.urls import path
from .views import RegistroView, PerfilUsuarioView, ActualizarRolView, UsuarioListView, MyTokenObtainPairView
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('login/', MyTokenObtainPairView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('registro/', RegistroView.as_view(), name='registro'),
    path('perfil/', PerfilUsuarioView.as_view(), name='perfil'),
    path('<int:pk>/rol/', ActualizarRolView.as_view(), name='actualizar_rol'),
    path('listar/', UsuarioListView.as_view(), name='usuarios-listar'),
]
