import { supabase } from './supabase';

export async function testSupabaseConnection() {
  if (!supabase) {
    console.error('Supabase is not configured. Check your .env file.');
    return;
  }

  const { data, error } = await supabase
    .from('menu_items')
    .select('id, name')
    .limit(5);

  if (error) {
    console.error('Supabase connection error:', error.message);
    return;
  }

  console.log('Supabase connected successfully!');
  console.log('Menu items:', data);
}