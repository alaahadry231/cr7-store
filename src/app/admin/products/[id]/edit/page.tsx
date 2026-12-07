import { Suspense } from "react";
import EditProductForm from "./EditProductForm";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="text-center py-20 text-white">جاري التحميل...</div>}>
      <EditProductForm params={params} />
    </Suspense>
  );
}