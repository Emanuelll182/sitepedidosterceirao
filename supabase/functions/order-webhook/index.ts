import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface OrderItem {
  product_name: string;
  quantity: number;
}

interface OrderWebhookPayload {
  code: string;
  items: OrderItem[];
  status?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseKey);

    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { 
          status: 405, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const payload: OrderWebhookPayload = await req.json();
    
    console.log('Received order webhook:', payload);

    // Validate payload
    if (!payload.code || !payload.items || !Array.isArray(payload.items)) {
      return new Response(
        JSON.stringify({ 
          error: 'Invalid payload. Required: code, items (array)' 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Check if order already exists
    const { data: existingOrder, error: checkError } = await supabase
      .from('orders')
      .select('id')
      .eq('code', payload.code)
      .maybeSingle();

    if (checkError) {
      console.error('Error checking existing order:', checkError);
      return new Response(
        JSON.stringify({ error: 'Database error' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (existingOrder) {
      return new Response(
        JSON.stringify({ 
          message: 'Order already exists',
          order_id: existingOrder.id 
        }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Create new order
    const { data: newOrder, error: orderError } = await supabase
      .from('orders')
      .insert({
        code: payload.code,
        status: payload.status || 'aberto'
      })
      .select('id')
      .single();

    if (orderError) {
      console.error('Error creating order:', orderError);
      return new Response(
        JSON.stringify({ error: 'Failed to create order' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Insert order items
    const orderItems = payload.items.map(item => ({
      order_id: newOrder.id,
      product_name: item.product_name,
      quantity: item.quantity
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) {
      console.error('Error creating order items:', itemsError);
      
      // Cleanup: delete the order if items creation failed
      await supabase
        .from('orders')
        .delete()
        .eq('id', newOrder.id);

      return new Response(
        JSON.stringify({ error: 'Failed to create order items' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log('Order created successfully:', newOrder.id);

    return new Response(
      JSON.stringify({ 
        message: 'Order created successfully',
        order_id: newOrder.id,
        code: payload.code
      }),
      { 
        status: 201, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});