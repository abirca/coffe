from rest_framework import serializers
from .models import Proveedor, Compra, DetalleCompra
from inventario.models import Producto

class ProveedorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Proveedor
        fields = '__all__'

class ProductoCompraSerializer(serializers.ModelSerializer):
    """Serializer básico para productos en detalles de compra"""
    class Meta:
        model = Producto
        fields = ['id', 'nombre', 'precio_compra']

class DetalleCompraSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    producto = ProductoCompraSerializer(read_only=True)
    
    class Meta:
        model = DetalleCompra
        fields = ['id', 'producto', 'producto_nombre', 'cantidad', 'precio_unitario', 'subtotal']

class DetalleCompraCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = DetalleCompra
        fields = ['producto', 'cantidad', 'precio_unitario']

class CompraSerializer(serializers.ModelSerializer):
    detalles = DetalleCompraSerializer(many=True, read_only=True)
    proveedor_nombre = serializers.CharField(source='proveedor.nombre', read_only=True)
    total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = Compra
        fields = ['id', 'proveedor', 'proveedor_nombre', 'fecha', 'total', 'detalles']

class CompraCreateSerializer(serializers.ModelSerializer):
    detalles = DetalleCompraCreateSerializer(many=True)
    
    class Meta:
        model = Compra
        fields = ['proveedor', 'detalles']
    
    def create(self, validated_data):
        detalles_data = validated_data.pop('detalles')
        compra = Compra.objects.create(**validated_data)
        
        total_compra = 0
        for detalle_data in detalles_data:
            # Calcular subtotal
            subtotal = detalle_data['cantidad'] * detalle_data['precio_unitario']
            total_compra += subtotal
            
            # Crear detalle
            DetalleCompra.objects.create(
                compra=compra,
                **detalle_data
            )
            
            # Actualizar stock del producto
            producto = detalle_data['producto']
            producto.stock += detalle_data['cantidad']
            producto.save()
        
        # Actualizar total de la compra
        compra.total = total_compra
        compra.save()
        
        return compra

    def to_representation(self, instance):
        # Retornar representación completa después de crear
        return CompraSerializer(instance).data