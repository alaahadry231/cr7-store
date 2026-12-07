import { sql } from "@/lib/db";

export async function getAllProducts() {
  const result = await sql`SELECT * FROM products ORDER BY created_at DESC`;
  return result;
}

export async function getProductStats() {
  const result = await sql`
    SELECT 
      COUNT(*) as total_products,
      COALESCE(SUM(quantity * buy_price), 0) as total_capital,
      COUNT(*) FILTER (WHERE quantity <= min_quantity) as low_stock_count
    FROM products
  `;
  return result[0];
}