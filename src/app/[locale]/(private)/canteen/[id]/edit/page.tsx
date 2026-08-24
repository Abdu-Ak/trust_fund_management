"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  useCanteenTransaction,
  useUpdateTransaction,
} from "@/hooks/useCanteen";
import { useAuth } from "@/context/AuthContext";
import { CanteenTransactionForm } from "@/components/canteen/CanteenTransactionForm";
import { CanteenTransactionFormData } from "@/schemas/canteen";
import { Skeleton } from "@heroui/react";
import { ArrowLeft } from "lucide-react";

export default function EditTransactionPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = use(params);
  const router = useRouter();
  const t = useTranslations("canteen");
  const currentLocale = (locale as "en" | "ml") || "en";
  const { user } = useAuth();

  const { data: tx, isLoading } = useCanteenTransaction(id);
  const updateMutation = useUpdateTransaction();


  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 pb-12">
        <Skeleton className="h-10 w-1/3 rounded-lg bg-slate-100" />
        <Skeleton className="h-96 w-full rounded-lg bg-slate-100" />
      </div>
    );
  }

  if (!tx) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <p className="text-slate-500 text-xs">Transaction not found</p>
      </div>
    );
  }

  const handleSubmit = async (data: CanteenTransactionFormData) => {
    try {
      // Build diff — only include fields that actually changed
      const changedFields: Partial<CanteenTransaction> = {};
      if (data.type !== tx.type) changedFields.type = data.type;
      if (data.category !== tx.category) changedFields.category = data.category;
      if ((data.description || "") !== (tx.description || "")) changedFields.description = data.description || "";
      if (data.date !== tx.date) changedFields.date = data.date;
      if (Number(data.promised_amount) !== tx.promised_amount) changedFields.promised_amount = Number(data.promised_amount) || 0;
      if (Number(data.given_amount) !== tx.given_amount) changedFields.given_amount = Number(data.given_amount) || 0;
      if (Number(data.fiscal_year) !== tx.fiscal_year) changedFields.fiscal_year = Number(data.fiscal_year) || 2026;

      // Always include amounts together so status is recomputed correctly
      if (changedFields.promised_amount !== undefined && changedFields.given_amount === undefined)
        changedFields.given_amount = tx.given_amount;
      if (changedFields.given_amount !== undefined && changedFields.promised_amount === undefined)
        changedFields.promised_amount = tx.promised_amount;

      await updateMutation.mutateAsync({
        id: tx.$id,
        updates: changedFields,
        editorId: user?.$id,
        editorName: user?.name || user?.email || "Admin User",
      });
      router.push(`/${currentLocale}/canteen/${tx.$id}`);
    } catch {
      alert("Failed to update transaction");
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-2 rounded-lg text-slate-600 hover:text-slate-900 bg-white border border-slate-200 shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer flex items-center justify-center shrink-0"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {t("editTransaction")}
          </h1>
          <p className="text-xs text-slate-500">
            Update amounts, category, or note details
          </p>
        </div>
      </div>

      <CanteenTransactionForm
        initialValues={{
          type: tx.type,
          category: tx.category,
          description: tx.description,
          date: tx.date,
          promised_amount: tx.promised_amount,
          given_amount: tx.given_amount,
          fiscal_year: tx.fiscal_year,
        }}
        onSubmit={handleSubmit}
        onCancel={() => router.back()}
        isPending={updateMutation.isPending}
        locale={currentLocale}
      />
    </div>
  );
}
