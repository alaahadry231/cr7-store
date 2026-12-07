"use server";

import { sql } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const supplierSchema = z.object({
  name: z.string().min(2, "اسم المورد مطلوب"),
  phone: z.string().optional(),
  balance: z.coerce.number().default(0),
});

export async function createSupplier(formData: any) {
  const result = supplierSchema.safeParse(formData);
  if (!result.success) return { error: result.error.issues[0].message };

  const { name, phone, balance } = result.data;

  try {
    await sql`
      INSERT INTO suppliers (name, phone, balance)
      VALUES (${name}, ${phone || null}, ${balance})
    `;
    revalidatePath("/admin/suppliers");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء إضافة المورد." };
  }
}

export async function deleteSupplier(id: number) {
  try {
    await sql`DELETE FROM suppliers WHERE id = ${id}`;
    revalidatePath("/admin/suppliers");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء حذف المورد." };
  }
}