"use server";

import { sql } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const customerSchema = z.object({
  name: z.string().min(2, "اسم العميل مطلوب"),
  phone: z.string().optional(),
  balance: z.coerce.number().default(0),
});

export async function createCustomer(formData: any) {
  const result = customerSchema.safeParse(formData);
  if (!result.success) return { error: result.error.issues[0].message };

  const { name, phone, balance } = result.data;

  try {
    await sql`
      INSERT INTO customers (name, phone, balance)
      VALUES (${name}, ${phone || null}, ${balance})
    `;
    revalidatePath("/admin/customers");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء إضافة العميل." };
  }
}

export async function deleteCustomer(id: number) {
  try {
    await sql`DELETE FROM customers WHERE id = ${id}`;
    revalidatePath("/admin/customers");
    return { success: true };
  } catch (error) {
    return { error: "حدث خطأ أثناء حذف العميل." };
  }
}