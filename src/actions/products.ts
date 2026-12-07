"use server";

import { sql } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const productSchema = z.object({
  name: z.string().min(2, "اسم المنتج مطلوب"),
  buy_price: z.coerce.number().min(0, "سعر الشراء لا يمكن أن يكون سالباً"),
  sell_price: z.coerce.number().min(0, "سعر البيع لا يمكن أن يكون سالباً"),
  min_quantity: z.coerce.number().int().min(0).default(5),
  category_id: z.coerce.number().optional().nullable(),
});

export async function createProduct(formData: any) {
  const result = productSchema.safeParse(formData);
  if (!result.success) return { error: result.error.issues[0].message };

  const { name, buy_price, sell_price, min_quantity, category_id } = result.data;

  try {
    await sql`
      INSERT INTO products (name, buy_price, sell_price, quantity, min_quantity, category_id)
      VALUES (${name}, ${buy_price}, ${sell_price}, 0, ${min_quantity}, ${category_id || null})
    `;
    revalidatePath("/admin/products");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "حدث خطأ أثناء إضافة المنتج." };
  }
}

export async function updateProduct(id: number, formData: any) {
  const updateSchema = productSchema.extend({
    quantity: z.coerce.number().int().min(0).optional(),
  });
  
  const result = updateSchema.safeParse(formData);
  if (!result.success) return { error: result.error.issues[0].message };

  const { name, buy_price, sell_price, quantity, min_quantity, category_id } = result.data;

  try {
    if (quantity !== undefined) {
      await sql`
        UPDATE products 
        SET name = ${name}, buy_price = ${buy_price}, sell_price = ${sell_price}, 
            quantity = ${quantity}, min_quantity = ${min_quantity}, category_id = ${category_id || null}, updated_at = NOW()
        WHERE id = ${id}
      `;
    } else {
      await sql`
        UPDATE products 
        SET name = ${name}, buy_price = ${buy_price}, sell_price = ${sell_price}, 
            min_quantity = ${min_quantity}, category_id = ${category_id || null}, updated_at = NOW()
        WHERE id = ${id}
      `;
    }
    revalidatePath("/admin/products");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء تعديل المنتج." };
  }
}

export async function deleteProduct(id: number) {
  try {
    await sql`DELETE FROM products WHERE id = ${id}`;
    revalidatePath("/admin/products");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء حذف المنتج." };
  }
}