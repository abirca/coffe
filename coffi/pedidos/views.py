from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import Pedido, DetallePedido
from .serializers import PedidoSerializer, DetallePedidoSerializer
from inventario.models import Producto
import requests

def enviar_whatsapp(numero, mensaje):
    url = 'https://api.chat-api.com/instanceXXXX/sendMessage?token=XXXX'
    data = {
        'phone': f'57{numero}',  # Colombia
        'body': mensaje
    }
    requests.post(url, json=data)

class PedidoViewSet(viewsets.ModelViewSet):
    queryset = Pedido.objects.all()
    serializer_class = PedidoSerializer

    def get_queryset(self):
        estado = self.request.query_params.get('estado')
        if estado:
            return Pedido.objects.filter(estado=estado)
        return super().get_queryset()

    def perform_create(self, serializer):
        pedido = serializer.save()

        # Enviar mensaje WhatsApp si tiene número
        #if pedido.whatsapp:
         #   mensaje = self.generar_mensaje_pedido(pedido)
            #enviar_whatsapp(pedido.whatsapp, mensaje)

    def generar_mensaje_pedido(self, pedido):
        mensaje = f"📋 *Resumen de tu pedido en Coffe*\n\n"
        mensaje += f"🪑 Mesa: {pedido.mesa.numero}\n"
        mensaje += f"📦 Pedido: #{pedido.id}\n\n"
        for detalle in pedido.detalles.all():
            mensaje += f"- {detalle.producto.nombre} x {detalle.cantidad} = ${detalle.subtotal}\n"
        mensaje += f"\n💰 *Total: ${pedido.total():,.0f}*"
        mensaje += f"\n\nGracias por tu pedido. 🍽️"
        return mensaje


class DetallePedidoViewSet(viewsets.ModelViewSet):
    queryset = DetallePedido.objects.all()
    serializer_class = DetallePedidoSerializer
