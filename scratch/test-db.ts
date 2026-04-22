import { neon } from '@neondatabase/serverless';

async function test() {
  const sql = neon(process.env.DATABASE_URL!);
  try {
    console.log('Testing Neon connection...');
    const result = await sql`SELECT 1 + 1 as sum`;
    console.log('Connection successful, sum is:', result[0].sum);

    console.log('Checking for chat_history table...');
    const tableExists = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'chat_history'
      );
    `;
    
    if (tableExists[0].exists) {
      console.log('chat_history table exists.');
    } else {
      console.log('chat_history table does NOT exist. Creating it...');
      await sql`
        CREATE TABLE chat_history (
          id SERIAL PRIMARY KEY,
          user_message TEXT NOT NULL,
          assistant_message TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `;
      console.log('chat_history table created.');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

test();
