import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function test() {
  try {
    console.log('Testing Supabase connection...');
    const { data, error } = await supabase.from('leads').select('count', { count: 'exact', head: true });
    if (error) {
      if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
        console.log('leads table does NOT exist. Please create it in Supabase dashboard.');
      } else {
        throw error;
      }
    } else {
      console.log('leads table exists.');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

test();
