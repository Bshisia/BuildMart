import { createClient } from './supabase';
import { createServerClient } from './supabaseServer';

/**
 * Client-side: fetch all products
 */
export async function getProductsClient() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Client-side: fetch featured products
 */
export async function getFeaturedProductsClient() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_featured', true)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Client-side: fetch daily deals
 */
export async function getDailyDealsClient() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_deal', true)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Client-side: fetch products by category slug
 */
export async function getProductsByCategoryClient(slug) {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      categories (
        name,
        slug
      )
    `)
    .eq('categories.slug', slug)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Server-side: fetch all products (for Server Components)
 */
export async function getProductsServer() {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Server-side: fetch featured products (for Server Components)
 */
export async function getFeaturedProductsServer() {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_featured', true)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Server-side: fetch products by category slug (for Server Components)
 */
export async function getProductsByCategoryServer(slug) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      categories ( name, slug )
    `)
    .eq('categories.slug', slug)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}