from rest_framework import serializers
from .models import Pedido, DetallePedido
from inventario.models import Producto

class DetallePedidoSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    producto_precio = serializers.DecimalField(source='producto.precio_venta', max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = DetallePedido
        fields = ['id', 'pedido', 'producto', 'producto_nombre', 'cantidad', 'subtotal', 'producto_precio']
        read_only_fields = ['subtotal', 'producto_nombre', 'producto_precio']

    def create(self, validated_data):
        producto = validated_data['producto']
        validated_data['subtotal'] = producto.precio_venta * validated_data['cantidad']
        return super().create(validated_data)

class PedidoSerializer(serializers.ModelSerializer):
    detalles = DetallePedidoSerializer(many=True, read_only=True)
    mesa_numero = serializers.IntegerField(source='mesa.numero', read_only=True)
    total = serializers.SerializerMethodField()

    class Meta:
        model = Pedido
        fields = ['id', 'mesa', 'mesa_numero', 'creado_en', 'actualizado_en', 'estado', 'whatsapp', 'detalles', 'total'] # <-- Campo añadido
        read_only_fields = ['creado_en', 'actualizado_en'] # Asegúrate de que no se pueda modificar manualmente

    def get_total(self, obj):
        return obj.total()
    
    def update(self, instance, validated_data):
        nuevo_estado = validated_data.get("estado", instance.estado)

        # 👮 Validar transición
        if nuevo_estado == "cancelado" and instance.estado != "pendiente":
            raise serializers.ValidationError("Solo se puede cancelar si el pedido está pendiente.")
        
        # El campo 'actualizado_en' se actualizará automáticamente al guardar la instancia
        return super().update(instance, validated_data)
