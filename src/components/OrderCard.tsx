import { Order } from '@/types/order';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, Package } from 'lucide-react';
import { useUpdateOrderStatus } from '@/hooks/useOrders';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface OrderCardProps {
  order: Order;
}

export const OrderCard = ({ order }: OrderCardProps) => {
  const updateOrderStatus = useUpdateOrderStatus();

  const handleStatusToggle = () => {
    const newStatus = order.status === 'aberto' ? 'encerrado' : 'aberto';
    updateOrderStatus.mutate({ id: order.id, status: newStatus });
  };

  const isOpen = order.status === 'aberto';

  return (
    <Card className="bg-gradient-card shadow-card hover:shadow-lilac transition-all duration-300 animate-scale-in">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            {order.code}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge 
              variant={isOpen ? "default" : "secondary"}
              className={`${isOpen ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'} capitalize`}
            >
              {isOpen ? <Clock className="w-3 h-3 mr-1" /> : <CheckCircle className="w-3 h-3 mr-1" />}
              {order.status}
            </Badge>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          {format(new Date(order.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
        </p>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Package className="w-4 h-4 text-primary" />
            Produtos
          </div>
          <div className="space-y-1">
            {order.order_items?.map((item) => (
              <div key={item.id} className="flex justify-between items-center p-2 rounded-lg bg-accent/50">
                <span className="text-sm text-foreground">{item.product_name}</span>
                <Badge variant="outline" className="text-xs">
                  {item.quantity}x
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {isOpen && (
          <Button 
            onClick={handleStatusToggle}
            disabled={updateOrderStatus.isPending}
            className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-300"
          >
            {updateOrderStatus.isPending ? 'Encerrando...' : 'Encerrar Pedido'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};