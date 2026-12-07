"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteInvoice } from "@/actions/invoices";

export default function DeleteInvoiceButton({ invoiceId }: { invoiceId: number }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (confirm("هل أنت متأكد من حذف هذه الفاتورة؟ سيتم إرجاع الكميات للمخزون وتعديل الصندوق والديون.")) {
      setLoading(true);
      const res = await deleteInvoice(invoiceId);
      if (res.success) {
        router.refresh();
      } else {
        alert(res.error);
      }
      setLoading(false);
    }
  };

  return (
    <button onClick={handleDelete} disabled={loading} className="text-red-500 hover:text-red-400 transition-colors disabled:opacity-50">
      <Trash2 size={18} />
    </button>
  );
}