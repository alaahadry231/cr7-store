"use server";

import { sql } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const categorySchema = z.object({
  name: z.string().min(2, "اسم التصنيف مطلوب"),
});

export async function createCategory(formData: any) {
  const result = categorySchema.safeParse(formData);
  if (!result.success) return { error: result.error.issues[0].message };

  const { name } = result.data;

  try {
    await sql`INSERT INTO categories (name) VALUES (${name})`;
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { success: true };
  } catch (error: any) {
    if (error.code === '23505') return { error: "هذا التصنيف موجود بالفعل" };
    return { error: "حدث خطأ أثناء إضافة التصنيف." };
  }
}

export async function deleteCategory(id: number) {
  try {
    await sql`DELETE FROM categories WHERE id = ${id}`;
    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء حذف التصنيف." };
  }
}