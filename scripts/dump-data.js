const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase URL or Service Role Key in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function dump() {
  const tables = ['products', 'profiles', 'orders', 'order_items'];
  const data = {};

  for (const table of tables) {
    console.log(`Fetching ${table}...`);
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
