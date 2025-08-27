from rest_framework import generics, permissions
from rest_framework.response import Response
from .serializers import RegistroSerializer, PerfilUsuarioSerializer, ActualizarRolSerializer, UsuarioListSerializer
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import MyTokenObtainPairSerializer

User = get_user_model()

class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer

class RegistroView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegistroSerializer
    

class PerfilUsuarioView(generics.RetrieveAPIView):
    serializer_class = PerfilUsuarioSerializer
    

    def get_object(self):
        return self.request.user

class ActualizarRolView(generics.UpdateAPIView):
    queryset = User.objects.all()
    serializer_class = ActualizarRolSerializer


class UsuarioListView(generics.ListAPIView):
    queryset = User.objects.all()
    serializer_class = UsuarioListSerializer
     
