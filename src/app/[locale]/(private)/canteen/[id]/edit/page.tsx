"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  useCanteenTransaction,
  useUpdateTransaction,
} from "@/hooks/useCanteen";
import { CANTEEN_CATEGORIES, TransactionType } from "@/lib/canteen";
import {
  Card,
  CardHeader,
  CardContent,
  Input,
  Skeleton,
} from "@heroui/react";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function EditTransactionPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = use(params);
  const router = useRouter();
  const t = useTranslations("canteen");
  const currentLocale = (locale as "en" | "ml") || "en";

  const { data: tx, isLoading } = useCanteenTransaction(id);
  const updateMutation = useUpdateTransaction();

  const [type, setType] = useState<TransactionType>("income");
  const [category, setCategory] = useState<string>("annual_offer");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [promisedAmount, setPromisedAmount] = useState<number>(0);
  const [givenAmount, setGivenAmount] = useState<number>(0);

  useEffect(() => {
    if (tx) {
      setType(tx.type);
      setCategory(tx.category);
      setDescription(tx.description || "");
      setDate(tx.date || "");
      setPromisedAmount(tx.promised_amount || 0);
      setGivenAmount(tx.given_amount || 0);
    }
  }, [tx]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateMutation.mutateAsync({
        id: tx.$id,
        updates: {
          type,
          category,
          description,
          date,
          promised_amount: Number(promisedAmount) || 0,
          given_amount: Number(givenAmount) || 0,
        },
        editorName: "Admin User",
      });
      router.push(`/${currentLocale}/canteen/${tx.$id}`);
    } catch {
      alert("Failed to update transaction");
    }
  };

  const categoryOptions = CANTEEN_CATEGORIES[type] || [];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {t("editTransaction")}
          </h1>
          <p className="text-xs text-slate-500">
            Update amounts, category, or note details
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.back()}
          className="text-slate-600 hover:text-slate-900 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-slate-200 shadow-2xs hover:bg-slate-50 transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t("cancel")}</span>
        </button>
      </div>

      <Card className="bg-white border border-slate-200 rounded-lg shadow-2xs p-2">
        <CardHeader className="px-6 pt-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100/80 rounded-xl border border-slate-200/60 w-fit">
            <button
              type="button"
              onClick={() => setType("income")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                type === "income"
                  ? "bg-white text-emerald-700 shadow-2xs font-bold"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {t("incomeTitle")}
            </button>
            <button
              type="button"
              onClick={() => setType("expense")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                type === "expense"
                  ? "bg-white text-amber-700 shadow-2xs font-bold"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {t("expenseTitle")}
            </button>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t("category")} *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                aria-label={t("category")}
                className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-600 transition-colors cursor-pointer"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {currentLocale === "ml" ? cat.ml : cat.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t("promisedAmount")} (₹)
                </label>
                <Input
                  type="number"
                  min="0"
                  value={promisedAmount.toString()}
                  onChange={(e) =>
                    setPromisedAmount(Number(e.target.value) || 0)
                  }
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t("givenAmount")} (₹) *
                </label>
                <Input
                  type="number"
                  min="0"
                  value={givenAmount.toString()}
                  onChange={(e) => setGivenAmount(Number(e.target.value) || 0)}
                  required
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t("date")} *
              </label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t("description")}
              </label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => router.back()}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                {t("cancel")}
              </button>
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-xs shadow-xs px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5"
              >
                {updateMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{updateMutation.isPending ? t("saving") : t("save")}</span>
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
