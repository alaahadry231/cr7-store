"use server";

import { sql } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const invoiceSchema = z.object({
  type: z.enum(["sale", "purchase", "opening_stock"]),
  customer_id: z.number().optional().nullable(),
  supplier_id: z.number().optional().nullable(),
  payment_type: z.enum(["cash", "credit"]).default("cash"),
  discount: z.coerce.number().min(0).default(0),
  items: z.array(z.object({
    product_id: z.number(),
    quantity: z.number().min(1),
    price: z.number().min(0),
  })).min(1, "يجب إضافة منتج واحد على الأقل"),
});

export async function createInvoice(formData: any) {
  const result = invoiceSchema.safeParse(formData);
  if (!result.success) return { error: result.error.issues[0].message };

  const { type, customer_id, supplier_id, payment_type, discount, items } = result.data;

  try {
    // 1. حساب الإجمالي
    let total = 0;
    for (const item of items) {
      total += item.quantity * item.price;
    }
    total -= discount;

    // 2. تحديد الدفع (بضاعة أول المدة لا تؤثر على الصندوق)
    let paid = 0;
    let remaining = 0;
    let status = "paid";

    if (type === "opening_stock") {
      paid = 0;
      remaining = 0;
      status = "paid";
    } else if (payment_type === "cash") {
      paid = total;
      remaining = 0;
      status = "paid";
    } else {
      paid = 0;
      remaining = total;
      status = "credit";
    }

    // 3. إنشاء الفاتورة
    const newInvoice = await sql`
      INSERT INTO invoices (type, customer_id, supplier_id, total, paid, remaining, status, payment_type, discount)
      VALUES (${type}, ${customer_id || null}, ${supplier_id || null}, ${total}, ${paid}, ${remaining}, ${status}, ${payment_type}, ${discount})
      RETURNING id
    `;
    const invoiceId = newInvoice[0].id;

    // 4. إضافة تفاصيل الفاتورة وتحديث المخزون
    for (const item of items) {
      // جلب سعر الشراء الحالي للمنتج (عشان نحسب الربح لاحقاً)
      const productData = await sql`SELECT buy_price FROM products WHERE id = ${item.product_id}`;
      const currentBuyPrice = productData[0]?.buy_price || 0;

      await sql`
        INSERT INTO invoice_items (invoice_id, product_id, quantity, price, buy_price, total)
        VALUES (${invoiceId}, ${item.product_id}, ${item.quantity}, ${item.price}, ${currentBuyPrice}, ${item.quantity * item.price})
      `;

      // تحديث المخزون
      if (type === "sale") {
        await sql`UPDATE products SET quantity = quantity - ${item.quantity} WHERE id = ${item.product_id}`;
      } else {
        await sql`UPDATE products SET quantity = quantity + ${item.quantity} WHERE id = ${item.product_id}`;
      }
    }

    // 5. تحديث الصندوق (فقط للبيع والشراء، مش لبضاعة أول المدة)
    if (type !== "opening_stock" && payment_type === "cash") {
      await sql`
        INSERT INTO transactions (type, amount, description)
        VALUES (${type === 'sale' ? 'income' : 'expense'}, ${total}, ${'فاتورة ' + (type === 'sale' ? 'بيع' : 'شراء') + ' رقم ' + invoiceId})
      `;
    } 
    // 6. تحديث ديون العملاء أو الموردين (فقط للبيع والشراء الآجل)
    else if (type !== "opening_stock" && payment_type === "credit") {
      if (type === "sale" && customer_id) {
        await sql`UPDATE customers SET balance = balance + ${total} WHERE id = ${customer_id}`;
      } else if (type === "purchase" && supplier_id) {
        await sql`UPDATE suppliers SET balance = balance + ${total} WHERE id = ${supplier_id}`;
      }
    }

    revalidatePath("/admin/invoices");
    revalidatePath("/admin/products");
    revalidatePath("/admin");
    return { success: true, invoiceId };
  } catch (error) {
    console.error("CREATE INVOICE ERROR:", error);
    return { error: "حدث خطأ أثناء حفظ الفاتورة." };
  }
}

export async function deleteInvoice(id: number) {
  try {
    const invoiceResult = await sql`SELECT * FROM invoices WHERE id = ${id}`;
    if (invoiceResult.length === 0) return { error: "الفاتورة غير موجودة" };
    
    const invoice = invoiceResult[0];
    const items = await sql`SELECT * FROM invoice_items WHERE invoice_id = ${id}`;

    for (const item of items) {
      if (invoice.type === "sale") {
        await sql`UPDATE products SET quantity = quantity + ${item.quantity} WHERE id = ${item.product_id}`;
      } else {
        await sql`UPDATE products SET quantity = quantity - ${item.quantity} WHERE id = ${item.product_id}`;
      }
    }

    if (invoice.type !== "opening_stock" && invoice.payment_type === "cash") {
      await sql`
        DELETE FROM transactions 
        WHERE description LIKE ${'%فاتورة ' + (invoice.type === 'sale' ? 'بيع' : 'شراء') + ' رقم ' + id + '%'}
      `;
    } 
    else if (invoice.type !== "opening_stock" && invoice.payment_type === "credit") {
      if (invoice.type === "sale" && invoice.customer_id) {
        await sql`UPDATE customers SET balance = balance - ${invoice.total} WHERE id = ${invoice.customer_id}`;
      } else if (invoice.type === "purchase" && invoice.supplier_id) {
        await sql`UPDATE suppliers SET balance = balance - ${invoice.total} WHERE id = ${invoice.supplier_id}`;
      }
    }

    await sql`DELETE FROM invoice_items WHERE invoice_id = ${id}`;
    await sql`DELETE FROM invoices WHERE id = ${id}`;

    revalidatePath("/admin/invoices");
    revalidatePath("/admin/products");
    revalidatePath("/admin/cash");
    revalidatePath("/admin/reports");
    return { success: true };
  } catch (error) {
    console.error("DELETE INVOICE ERROR:", error);
    return { error: "حدث خطأ أثناء حذف الفاتورة." };
  }
}