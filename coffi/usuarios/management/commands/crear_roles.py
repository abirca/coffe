# usuarios/management/commands/crear_roles.py
from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group, Permission

class Command(BaseCommand):
    help = 'Crea los roles básicos del sistema'

    def handle(self, *args, **kwargs):
        roles = ['Administrador', 'Mesero', 'Cocina', 'Cajero']
        for rol in roles:
            grupo, creado = Group.objects.get_or_create(name=rol)
            if creado:
                self.stdout.write(self.style.SUCCESS(f'Rol creado: {rol}'))
            else:
                self.stdout.write(f'Rol ya existe: {rol}')
