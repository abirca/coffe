from django.db import models

class Mesa(models.Model):
    numero = models.PositiveIntegerField(unique=True)
    estado = models.CharField(max_length=20, choices=[
        ('libre', 'Libre'),
        ('ocupada', 'Ocupada'),
        ('reservada', 'Reservada'),
    ])
    capacidad = models.PositiveIntegerField(default=4)
    disponible = models.BooleanField(default=True)

    def __str__(self):
        return f"Mesa {self.numero} ({self.estado})"
