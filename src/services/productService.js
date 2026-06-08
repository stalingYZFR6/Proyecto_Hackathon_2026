import { supabase } from './supabaseClient';

const DEMO_PRODUCTS = [
  {
    id: 'demo-1',
    titulo: 'Bicicleta urbana',
    descripcion: 'Bicicleta en buen estado, ideal para ciudad.',
    categoria: 'Transporte',
    estado: 'usado',
    imagen_url: null,
    usuario_id: null,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-2',
    titulo: 'Libros de jardinería',
    descripcion: 'Colección de 5 libros sobre cultivo orgánico.',
    categoria: 'Libros',
    estado: 'bueno',
    imagen_url: null,
    usuario_id: null,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-3',
    titulo: 'Maceta de cerámica',
    descripcion: 'Maceta grande, perfecta para plantas de interior.',
    categoria: 'Hogar',
    estado: 'nuevo',
    imagen_url: null,
    usuario_id: null,
    created_at: new Date().toISOString(),
  },
];

export async function fetchProducts() {
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.warn('Usando productos demo:', error.message);
    return DEMO_PRODUCTS;
  }

  return data?.length ? data : DEMO_PRODUCTS;
}

export async function fetchProductById(id) {
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    const demo = DEMO_PRODUCTS.find((p) => p.id === id);
    if (demo) return demo;
    throw error;
  }

  return data;
}

export async function createProduct(product, userId) {
  const { data, error } = await supabase
    .from('productos')
    .insert([{ ...product, usuario_id: userId }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function fetchUserProducts(userId) {
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .eq('usuario_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}
