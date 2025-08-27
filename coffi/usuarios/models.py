# usuarios/models.py
from django.contrib.auth.models import AbstractUser
from django.db import models

class Usuario(AbstractUser):
    telefono = models.CharField(max_length=15, blank=True)
    rol = models.CharField(max_length=20, choices=[
        ('admin', 'Administrador'),
        ('mesero', 'Mesero'),
        ('cocina', 'Cocina'),
        ('cajero', 'Cajero'),
    ])

    def __str__(self):
        return f"{self.username} ({self.rol})"
