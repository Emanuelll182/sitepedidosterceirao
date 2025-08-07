export interface ParsedOrderItem {
  product_name: string;
  quantity: number;
}

export interface ParsedOrder {
  items: ParsedOrderItem[];
  code: string;
}

export function parseOrderMessage(message: string, orderCode?: string): ParsedOrder {
  const lines = message.trim().split('\n').filter(line => line.trim());
  
  const items: ParsedOrderItem[] = lines.map(line => {
    // Remove espaços extras e quebra em palavras
    const trimmedLine = line.trim();
    
    // Procura por padrão "numero + x" no final da linha
    const quantityMatch = trimmedLine.match(/(\d+)x\s*$/i);
    
    if (!quantityMatch) {
      throw new Error(`Formato inválido na linha: ${line}`);
    }
    
    const quantity = parseInt(quantityMatch[1], 10);
    
    // Remove a quantidade do final para obter o nome do produto
    const productName = trimmedLine
      .replace(/\s*\d+x\s*$/i, '')
      .trim()
      .toUpperCase();
    
    return {
      product_name: productName,
      quantity
    };
  });
  
  // Gera um código de pedido se não fornecido
  const code = orderCode || `PED${Date.now()}`;
  
  return {
    items,
    code
  };
}

export function createWebhookPayload(parsedOrder: ParsedOrder): {
  code: string;
  items: ParsedOrderItem[];
  status: string;
} {
  return {
    code: parsedOrder.code,
    items: parsedOrder.items,
    status: 'aberto'
  };
}