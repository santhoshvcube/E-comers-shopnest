const fs = require('fs');

const data = JSON.parse(fs.readFileSync('supabase-data-dump.json', 'utf8'));

let sql = 'BEGIN;\n\n';

// Products
if (data.products && data.products.length > 0) {
  sql += '-- Seed products\n';
  data.products.forEach(p => {
    sql += `INSERT INTO public.products (id, name, category, price_cents, rating, review_count, badge, image_url, created_at) VALUES ('${p.id}', '${p.name.replace(/'/g, "''")}', '${p.category}', ${p.price_cents}, ${p.rating}, ${p.review_count}, ${p.badge ? `'${p.badge}'` : 'NULL'}, '${p.image_url}', '${p.created_at}') ON CONFLICT (id) DO NOTHING;\n`;
  });
  sql += '\n';
}

// Profiles
if (data.profiles && data.profiles.length > 0) {
  sql += '-- Seed profiles\n';
  data.profiles.forEach(p => {
    sql += `INSERT INTO public.profiles (id, full_name, avatar_url, updated_at, mobile_number) VALUES ('${p.id}', ${p.full_name ? `'${p.full_name.replace(/'/g, "''")}'` : 'NULL'}, ${p.avatar_url ? `'${p.avatar_url}'` : 'NULL'}, '${p.updated_at}', ${p.mobile_number ? `'${p.mobile_number}'` : 'NULL'}) ON CONFLICT (id) DO NOTHING;\n`;
  });
  sql += '\n';
}

// Orders
if (data.orders && data.orders.length > 0) {
  sql += '-- Seed orders\n';
  data.orders.forEach(o => {
    sql += `INSERT INTO public.orders (id, user_id, status, total_cents, shipping_address, created_at) VALUES ('${o.id}', ${o.user_id ? `'${o.user_id}'` : 'NULL'}, '${o.status}', ${o.total_cents}, '${JSON.stringify(o.shipping_address)}', '${o.created_at}') ON CONFLICT (id) DO NOTHING;\n`;
  });
  sql += '\n';
}

// Order Items
if (data.order_items && data.order_items.length > 0) {
  sql += '-- Seed order_items\n';
  data.order_items.forEach(oi => {
    sql += `INSERT INTO public.order_items (id, order_id, product_id, quantity, price_at_purchase_cents) VALUES ('${oi.id}', ${oi.order_id ? `'${oi.order_id}'` : 'NULL'}, ${oi.product_id ? `'${oi.product_id}'` : 'NULL'}, ${oi.quantity}, ${oi.price_at_purchase_cents}) ON CONFLICT (id) DO NOTHING;\n`;
  });
  sql += '\n';
}

sql += 'COMMIT;';

fs.writeFileSync('supabase/seed.sql', sql);
console.log('Seed file generated at supabase/seed.sql');
