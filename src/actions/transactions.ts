"use server";

import { sql } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().min(0.01, "المبلغ يجب أن يكون أكبر من صفر"),
  description: z.string().optional(),
  customer_id: z.number().optional().nullable(),
  supplier_id: z.number().optional().nullable(),
});

export async function createTransaction(formData: any) {
  const result = transactionSchema.safeParse(formData);
  if (!result.success) return { error: result.error.issues[0].message };

  const { type, amount, description, customer_id, supplier_id } = result.data;

  try {
    // 1. إضافة الحركة للصندوق
    await sql`
      INSERT INTO transactions (type, amount, description, customer_id, supplier_id)
      VALUES (${type}, ${amount}, ${description || null}, ${customer_id || null}, ${supplier_id || null})
    `;

    // 2. إذا كان قبض من عميل، ننقص دينه
    if (type === "income" && customer_id) {
      await sql`UPDATE customers SET balance = balance - ${amount} WHERE id = ${customer_id}`;
    }
    
    // 3. إذا كان دفع لمورد، ننقص دينه (اللي علينا)
    if (type === "expense" && supplier_id) {
      await sql`UPDATE suppliers SET balance = balance - ${amount} WHERE id = ${supplier_id}`;
    }

    revalidatePath("/admin/cash");
    revalidatePath("/admin/customers");
    revalidatePath("/admin/suppliers");
    revalidatePath("/admin/reports");
    return { success: true };
  } catch (error) {
    console.error("TRANSACTION ERROR:", error);
    return { error: "حدث خطأ أثناء حفظ الحركة." };
  }
}

export async function deleteTransaction(id: number) {
  try {
    // 1. نجيب الحركة عشان نعرف تفاصيلها
    const transaction = await sql`SELECT * FROM transactions WHERE id = ${id}`;
    if (transaction.length === 0) return { error: "الحركة غير موجودة" };

    const { type, amount, customer_id, supplier_id } = transaction[0];

    // 2. نرجّع الرصيد للعميل/المورد (عكس الحركة)
    if (type === "income" && customer_id) {
      await sql`UPDATE customers SET balance = balance + ${amount} WHERE id = ${customer_id}`;
    }
    if (type === "expense" && supplier_id) {
      await sql`UPDATE suppliers SET balance = balance + ${amount} WHERE id = ${supplier_id}`;
    }

    // 3. نحذف الحركة من قاعدة البيانات
    await sql`DELETE FROM transactions WHERE id = ${id}`;

    revalidatePath("/admin/cash");
    revalidatePath("/admin/customers");
    revalidatePath("/admin/suppliers");
    revalidatePath("/admin/reports");
    return { success: true };
  } catch (error) {
    console.error("DELETE TRANSACTION ERROR:", error);
    return { error: "حدث خطأ أثناء حذف الحركة." };
  }
}