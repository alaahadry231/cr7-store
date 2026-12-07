"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteCustomer } from "@/actions/customers";

export default function DeleteCustomerButton({ customerId }: { customerId: number }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (confirm("هل أنت متأكد من حذف هذا العميل؟")) {
      setLoading(true);
      const res = await deleteCustomer(customerId);
      if (res.success) router.refresh();
      else alert(res.error);
      setLoading(false);
    }
  };

  return (
    <button onClick={handleDelete} disabled={loading} className="text-red-500 hover:text-red-400 transition-colors disabled:opacity-50">
      <Trash2 size={18} />
    </button>
  );
}