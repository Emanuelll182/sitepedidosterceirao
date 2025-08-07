import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OrdersSection } from '@/components/OrdersSection';
import { useOrders } from '@/hooks/useOrders';
import { Order } from '@/types/order';
import { ShoppingCart, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const Index = () => {
  const { data: orders = [], isLoading, error } = useOrders();
  const [activeTab, setActiveTab] = useState('abertos');

  // Real-time subscription for order updates
  useEffect(() => {
    const channel = supabase
      .channel('orders-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          // Trigger refetch when orders table changes
          window.location.reload();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const openOrders = orders.filter((order: Order) => order.status === 'aberto');
  const closedOrders = orders.filter((order: Order) => order.status === 'encerrado');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-background flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-primary animate-pulse"></div>
          <p className="text-lg text-muted-foreground">Carregando pedidos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-background flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <p className="text-lg text-destructive mb-4">Erro ao carregar pedidos</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-gradient-primary text-primary-foreground rounded-lg"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-background">
      {/* Header */}
      <div className="bg-gradient-card shadow-card border-b border-border">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center animate-fade-in">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 rounded-full bg-gradient-primary shadow-glow">
                <ShoppingCart className="w-8 h-8 text-primary-foreground" />
              </div>
              <Sparkles className="w-6 h-6 text-primary animate-pulse" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-4">
              Central de Pedidos
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Barraquinha do Terceirão
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Sistema automatizado para recebimento e organização de pedidos
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full animate-fade-in">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-card shadow-card">
            <TabsTrigger 
              value="abertos" 
              className="data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground"
            >
              Pedidos em Aberto ({openOrders.length})
            </TabsTrigger>
            <TabsTrigger 
              value="encerrados"
              className="data-[state=active]:bg-gradient-primary data-[state=active]:text-primary-foreground"
            >
              Pedidos Encerrados ({closedOrders.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="abertos" className="space-y-6">
            <OrdersSection 
              orders={openOrders}
              title="Pedidos em Aberto"
              emptyMessage="Nenhum pedido em aberto no momento"
            />
          </TabsContent>
          
          <TabsContent value="encerrados" className="space-y-6">
            <OrdersSection 
              orders={closedOrders}
              title="Pedidos Encerrados"
              emptyMessage="Nenhum pedido foi encerrado ainda"
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
