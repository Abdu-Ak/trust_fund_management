"use client";

import React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Card, CardHeader, CardContent, Button } from "@heroui/react";
import { Loader2 } from "lucide-react";

import {
  canteenTransactionSchema,
  CanteenTransactionFormData,
} from "@/schemas/canteen";
import { CANTEEN_CATEGORIES, TransactionType } from "@/lib/canteen";
import { FormInput } from "@/components/common/FormInput";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { FormDatePicker } from "@/components/common/FormDatePicker";

interface CanteenTransactionFormProps {
  initialValues?: Partial<CanteenTransactionFormData>;
  onSubmit: (data: CanteenTransactionFormData) => Promise<void>;
  onCancel: () => void;
  isPending?: boolean;
  locale?: string;
}

const FISCAL_YEAR_OPTIONS: SelectOption<number>[] = [
  { value: 2026, label: "2026" },
  { value: 2025, label: "2025" },
  { value: 2024, label: "2024" },
];

export function CanteenTransactionForm({
  initialValues,
  onSubmit,
  onCancel,
  isPending = false,
  locale = "en",
}: CanteenTransactionFormProps) {
  const t = useTranslations("canteen");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<CanteenTransactionFormData>({
    resolver: zodResolver(canteenTransactionSchema),
    defaultValues: {
      type: initialValues?.type || "income",
      category: initialValues?.category || "annual_offer",
      description: initialValues?.description || "",
      date: initialValues?.date || new Date().toISOString().split("T")[0],
      promised_amount: initialValues?.promised_amount ?? 0,
      given_amount: initialValues?.given_amount ?? 0,
      fiscal_year: initialValues?.fiscal_year ?? 2026,
    },
  });

  const selectedType = watch("type");

  const categoryOptions: SelectOption<string>[] = (
    CANTEEN_CATEGORIES[selectedType] || []
  ).map((cat) => ({
    value: cat.id,
    label: locale === "ml" ? cat.ml : cat.en,
  }));

  const handleTypeChange = (newType: TransactionType) => {
    setValue("type", newType);
    const availableCats = CANTEEN_CATEGORIES[newType];
    if (availableCats && availableCats.length > 0) {
      setValue("category", availableCats[0].id);
    }
  };

  return (
    <Card className="bg-white border border-slate-200 rounded-xl shadow-2xs p-2">
      <CardHeader className="px-6 pt-5 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-1 p-1 bg-slate-100/80 rounded-xl border border-slate-200/60 w-fit">
          <button
            type="button"
            onClick={() => handleTypeChange("income")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              selectedType === "income"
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
              selectedType === "expense"
                ? "bg-white text-amber-700 shadow-2xs font-bold"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            {t("expenseTitle")}
          </button>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Category Select */}
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <CustomSelect
                label={
                  <span>
                    {t("category")} <span className="text-red-500">*</span>
                  </span>
                }
                options={categoryOptions}
                value={field.value}
                onChange={field.onChange}
                error={errors.category?.message}
              />
            )}
          />

          {/* Amounts Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              {...register("promised_amount", { valueAsNumber: true })}
              type="number"
              min="0"
              label={`${t("promisedAmount")} (₹)`}
              placeholder="0"
              error={errors.promised_amount?.message}
            />

            <FormInput
              {...register("given_amount", { valueAsNumber: true })}
              type="number"
              min="0"
              label={
                <span>
                  {t("givenAmount")} (₹) <span className="text-red-500">*</span>
                </span>
              }
              placeholder="0"
              error={errors.given_amount?.message}
            />
          </div>

          {/* Date & Fiscal Year Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Controller
              name="date"
              control={control}
              render={({ field }) => (
                <FormDatePicker
                  label={t("date")}
                  isRequired
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.date?.message}
                />
              )}
            />

            <Controller
              name="fiscal_year"
              control={control}
              render={({ field }) => (
                <CustomSelect
                  label="Fiscal Year"
                  options={FISCAL_YEAR_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.fiscal_year?.message}
                />
              )}
            />
          </div>

          {/* Description */}
          <FormInput
            {...register("description")}
            label={t("description")}
            placeholder="Details, bill number, notes..."
            error={errors.description?.message}
          />

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              onClick={onCancel}
              isDisabled={isPending}
              className="text-xs font-medium text-slate-700 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              {t("cancel")}
            </Button>
            <Button
              type="submit"
              isDisabled={isPending}
              className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-xs shadow-xs px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isPending ? t("saving") : t("save")}</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
