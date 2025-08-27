# usuarios/serializers.py
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from rest_framework import serializers

User = get_user_model()

class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Puedes añadir claims al token aquí si quieres
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        # Añadir datos extra en la respuesta
        data['rol'] = user_role = self.user.groups.first().name if self.user.groups.exists() else None
        data['username'] = self.user.username
        return data


class RegistroSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    rol = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'rol']

    def create(self, validated_data):
        rol = validated_data.pop('rol')
        user = User.objects.create_user(**validated_data)
        grupo = Group.objects.get(name=rol)
        user.groups.add(grupo)
        return user

class PerfilUsuarioSerializer(serializers.ModelSerializer):
    rol = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'rol']

    def get_rol(self, obj):
        return obj.groups.first().name if obj.groups.exists() else None

class ActualizarRolSerializer(serializers.ModelSerializer):
    rol = serializers.CharField(write_only=True, required=False)
    password = serializers.CharField(write_only=True, required=False)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'rol', 'password', 'is_active']
        read_only_fields = ['id']

    def update(self, instance, validated_data):
        # Actualizar campos de usuario
        instance.username = validated_data.get('username', instance.username)
        instance.email = validated_data.get('email', instance.email)
        instance.is_active = validated_data.get('is_active', instance.is_active)

        # Actualizar la contraseña si se proporciona
        password_nuevo = validated_data.get('password')
        if password_nuevo:
            instance.set_password(password_nuevo)

        # Actualizar el rol si se proporciona
        rol_nuevo = validated_data.get('rol')
        if rol_nuevo:
            try:
                grupo_nuevo = Group.objects.get(name=rol_nuevo)
                instance.groups.set([grupo_nuevo])
            except Group.DoesNotExist:
                raise serializers.ValidationError({"rol": "El rol especificado no existe."})
        
        instance.save()
        return instance

class UsuarioListSerializer(serializers.ModelSerializer):
    rol = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'rol', 'is_active']

    def get_rol(self, obj):
        return obj.groups.first().name if obj.groups.exists() else None