"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCreateTransaction } from "@/hooks/useCanteen";
import { CANTEEN_CATEGORIES, TransactionType } from "@/lib/canteen";
import { Card, CardHeader, CardContent, Input } from "@heroui/react";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function NewTransactionPage() {
  const router = useRouter();
  const params = useParams();
  const locale = (params.locale as string) || "en";
  const t = useTranslations("canteen");

  const [type, setType] = useState<TransactionType>("income");
  const [category, setCategory] = useState<string>("annual_offer");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [promisedAmount, setPromisedAmount] = useState<number>(0);
  const [givenAmount, setGivenAmount] = useState<number>(0);
  const [fiscalYear, setFiscalYear] = useState<number>(2026);

  const createMutation = useCreateTransaction();

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const availableCats = CANTEEN_CATEGORIES[newType];
    if (availableCats.length > 0) {
      setCategory(availableCats[0].id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        type,
        category,
        description,
        date,
        promised_amount: Number(promisedAmount) || 0,
        given_amount: Number(givenAmount) || 0,
        created_by: "Admin User",
        fiscal_year: Number(fiscalYear) || 2026,
      });
      router.push(`/${locale}/canteen`);
    } catch {
      alert("Failed to create transaction");
    }
  };

  const categoryOptions = CANTEEN_CATEGORIES[type] || [];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {t("newTransaction")}
          </h1>
          <p className="text-xs text-slate-500">
            Record a new canteen income or expense entry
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
              onClick={() => handleTypeChange("income")}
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
              onClick={() => handleTypeChange("expense")}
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
            {/* Category Select */}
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
                    {locale === "ml" ? cat.ml : cat.en}
                  </option>
                ))}
              </select>
            </div>

            {/* Amounts Grid */}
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
                  placeholder="0"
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
                  placeholder="0"
                  required
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Date & Fiscal Year Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  Fiscal Year
                </label>
                <select
                  value={String(fiscalYear)}
                  onChange={(e) =>
                    setFiscalYear(Number(e.target.value) || 2026)
                  }
                  aria-label="Fiscal Year"
                  className="w-full bg-white border border-slate-300 text-slate-900 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-600 transition-colors cursor-pointer"
                >
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t("description")}
              </label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Details, bill number, notes..."
                className="w-full text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            {/* Action Buttons */}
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
                disabled={createMutation.isPending}
                className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-xs shadow-xs px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5"
              >
                {createMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{createMutation.isPending ? t("saving") : t("save")}</span>
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
