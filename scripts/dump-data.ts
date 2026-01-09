import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function dump() {
  const tables = ['products', 'profiles', 'orders', 'order_items'];
  const data: any = {};

  for (const table of tables) {
    const { data: tableData, error } = await supabase.from(table).select('*');
    if (error) {
      console.error(`Error fetching ${table}:`, error);
      continue;
    }
    data[table] = tableData;
  }

  fs.writeFileSync('supabase-data-dump.json', JSON.stringify(data, null, 2));
  console.log('Data dumped to supabase-data-dump.json');
}

dump();
