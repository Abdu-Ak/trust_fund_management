"use client";

import { useRouter, useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCreateTransaction } from "@/hooks/useCanteen";
import { useAuth } from "@/context/AuthContext";
import { CanteenTransactionForm } from "@/components/canteen/CanteenTransactionForm";
import { CanteenTransactionFormData } from "@/schemas/canteen";
import { ArrowLeft } from "lucide-react";

export default function NewTransactionPage() {
  const router = useRouter();
  const params = useParams();
  const locale = (params.locale as string) || "en";
  const t = useTranslations("canteen");
  const { user } = useAuth();

  const createMutation = useCreateTransaction();

  const handleSubmit = async (data: CanteenTransactionFormData) => {
    try {
      await createMutation.mutateAsync({
        type: data.type,
        category: data.category,
        description: data.description || "",
        date: data.date,
        promised_amount: Number(data.promised_amount) || 0,
        given_amount: Number(data.given_amount) || 0,
        created_by: user?.$id || "unknown",
        editorName: user?.name || user?.email || "Admin User",
        fiscal_year: Number(data.fiscal_year) || 2026,
      });
      router.push(`/${locale}/canteen`);
    } catch {
      alert("Failed to create transaction");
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
            {t("newTransaction")}
          </h1>
          <p className="text-xs text-slate-500">
            Record a new canteen income or expense entry
          </p>
        </div>
      </div>

      <CanteenTransactionForm
        onSubmit={handleSubmit}
        onCancel={() => router.back()}
        isPending={createMutation.isPending}
        locale={locale}
      />
    </div>
  );
}
