export interface OrderItem {
  id: string;
  product_name: string;
  quantity: number;
  created_at: string;
}

export interface Order {
  id: string;
  code: string;
  status: 'aberto' | 'encerrado';
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}