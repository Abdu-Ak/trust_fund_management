"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCanteenTransaction } from "@/hooks/useCanteen";
import { getCategoryLabel, parseHistory } from "@/lib/canteen";
import { Card, CardContent, Skeleton } from "@heroui/react";
import {
  ArrowLeft,
  Edit3,
  History,
  Calendar,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  Clock,
  Hash,
  User,
} from "lucide-react";

export default function TransactionDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = use(params);
  const router = useRouter();
  const t = useTranslations("canteen");
  const currentLocale = (locale as "en" | "ml") || "en";

  const { data: tx, isLoading } = useCanteenTransaction(id);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4 pb-12">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-20 rounded-lg bg-slate-100" />
          <Skeleton className="h-8 w-28 rounded-lg bg-slate-100" />
        </div>
        <Skeleton className="h-72 w-full rounded-2xl bg-slate-100" />
        <Skeleton className="h-52 w-full rounded-2xl bg-slate-100" />
        <Skeleton className="h-48 w-full rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!tx) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <div className="flex justify-center">
          <div className="p-4 rounded-2xl bg-red-50 text-red-500 border border-red-100">
            <AlertCircle className="w-8 h-8" />
          </div>
        </div>
        <h2 className="text-lg font-bold text-slate-900">{t("recordNotFound")}</h2>
        <p className="text-xs text-slate-500">
          {t("recordNotFoundDesc")}
        </p>
        <Link href={`/${currentLocale}/canteen`}>
          <button className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-5 py-2 rounded-xl text-xs transition-colors shadow-xs">
            {t("returnToCanteen")}
          </button>
        </Link>
      </div>
    );
  }

  const historyEntries = parseHistory(tx.history || []);
  const overdueAmount = Math.max(
    0,
    (tx.promised_amount || 0) - (tx.given_amount || 0),
  );
  const progressPct =
    tx.promised_amount > 0
      ? Math.min(100, ((tx.given_amount || 0) / tx.promised_amount) * 100)
      : 100;

  const isIncome = tx.type === "income";

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-12">
      {/* Nav Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-slate-600 hover:text-slate-900 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-slate-200 shadow-2xs hover:bg-slate-50 transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t("back")}</span>
        </button>

        <Link href={`/${currentLocale}/canteen/${tx.$id}/edit`}>
          <button className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-4 py-2 rounded-lg text-xs shadow-xs transition-colors flex items-center gap-1.5">
            <Edit3 className="w-3.5 h-3.5" />
            <span>{t("editTransaction")}</span>
          </button>
        </Link>
      </div>

      {/* Hero Card */}
      <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        {/* Coloured header stripe */}
        <div
          className={`h-1.5 w-full ${isIncome ? "bg-gradient-to-r from-emerald-500 to-emerald-400" : "bg-gradient-to-r from-amber-500 to-amber-400"}`}
        />
        <CardContent className="p-6 space-y-6">
          {/* Title Row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] uppercase font-bold px-2.5 py-1 rounded-full ${
                    isIncome
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {isIncome ? (
                    <TrendingUp className="w-2.5 h-2.5" />
                  ) : (
                    <TrendingDown className="w-2.5 h-2.5" />
                  )}
                  {tx.type}
                </span>
                <span
                  className={`inline-flex items-center text-[10px] uppercase font-bold px-2.5 py-1 rounded-full ${
                    tx.status === "paid"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                      : tx.status === "partial"
                        ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                        : "bg-red-50 text-red-700 border border-red-200/60"
                  }`}
                >
                  {tx.status === "paid" && (
                    <CheckCircle2 className="w-2.5 h-2.5 mr-1" />
                  )}
                  {tx.status === "overdue" && (
                    <AlertCircle className="w-2.5 h-2.5 mr-1" />
                  )}
                  {tx.status === "partial" && (
                    <Clock className="w-2.5 h-2.5 mr-1" />
                  )}
                  {tx.status}
                </span>
              </div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {getCategoryLabel(tx.category, currentLocale)}
              </h1>
              {tx.description && (
                <p className="text-xs text-slate-500 leading-relaxed">
                  {tx.description}
                </p>
              )}
            </div>

            {/* Meta strip */}
            <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1.5 shrink-0 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span className="font-mono font-medium text-slate-700">
                  {tx.date}
                </span>
              </span>
              <span className="flex items-center gap-1">
                <Hash className="w-3 h-3" />
                <span className="font-medium">FY {tx.fiscal_year}</span>
              </span>
              {tx.created_by && (
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  <span className="font-medium truncate max-w-[120px]">
                    {tx.created_by}
                  </span>
                </span>
              )}
            </div>
          </div>

          {/* Amounts Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wide">
                {t("promisedAmount")}
              </span>
              <span className="text-base font-bold font-mono text-slate-800">
                ₹{(tx.promised_amount || 0).toLocaleString("en-IN")}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200/60 space-y-1">
              <span className="text-[10px] text-emerald-600 block font-semibold uppercase tracking-wide">
                {t("givenAmount")}
              </span>
              <span className="text-base font-bold font-mono text-emerald-700">
                ₹{(tx.given_amount || 0).toLocaleString("en-IN")}
              </span>
            </div>

            <div
              className={`p-4 rounded-xl border space-y-1 ${overdueAmount > 0 ? "bg-red-50 border-red-200/60" : "bg-slate-50 border-slate-200/80"}`}
            >
              <span
                className={`text-[10px] block font-semibold uppercase tracking-wide ${overdueAmount > 0 ? "text-red-500" : "text-slate-400"}`}
              >
                {t("overdueLabel")}
              </span>
              <span
                className={`text-base font-bold font-mono ${overdueAmount > 0 ? "text-red-600" : "text-slate-400"}`}
              >
                ₹{overdueAmount.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wide">
                {t("collectionLabel")}
              </span>
              <span className="text-base font-bold font-mono text-slate-800">
                {progressPct.toFixed(0)}%
              </span>
            </div>
          </div>

          {/* Progress Bar (Promised vs Given) */}
          {tx.promised_amount > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-medium text-slate-500">
                <span>{t("paymentProgress")}</span>
                <span>
                  ₹{(tx.given_amount || 0).toLocaleString("en-IN")} {t("amountOf")} ₹
                  {tx.promised_amount.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    progressPct >= 100
                      ? "bg-emerald-500"
                      : progressPct >= 50
                        ? "bg-amber-400"
                        : "bg-red-400"
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Audit History Timeline */}
      <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-xs">
        <CardContent className="p-6 space-y-5">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-50">
              <History className="w-3.5 h-3.5 text-emerald-700" />
            </div>
            <span>{t("history")}</span>
            {historyEntries.length > 0 && (
              <span className="ml-auto text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                {historyEntries.length}{" "}
                {historyEntries.length === 1 ? t("historyEntry") : t("historyEntries")}
              </span>
            )}
          </h2>

          {historyEntries.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <div className="flex justify-center">
                <div className="p-3 rounded-xl bg-slate-50 text-slate-300">
                  <History className="w-6 h-6" />
                </div>
              </div>
              <p className="text-xs text-slate-400">{t("noHistory")}</p>
            </div>
          ) : (
            <div className="relative pl-5 space-y-4 border-l-2 border-slate-100">
              {historyEntries.map((entry, idx) => {
                const isLast = idx === historyEntries.length - 1;
                return (
                  <div key={idx} className="relative">
                    {/* Timeline dot */}
                    <span
                      className={`absolute -left-6.25 top-1.5 w-3 h-3 rounded-full ring-2 ring-white ${
                        entry.action === "created"
                          ? "bg-emerald-500"
                          : entry.action === "updated"
                            ? "bg-amber-400"
                            : "bg-red-400"
                      }`}
                    />

                    <div
                      className={`rounded-xl border p-3.5 space-y-2 text-xs transition-colors ${
                        isLast ? "bg-slate-50 border-slate-200" : "bg-white border-slate-100"
                      }`}
                    >
                      {/* Entry header */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 font-bold flex items-center justify-center text-[10px] uppercase shrink-0">
                            {(entry.userName || "?").charAt(0)}
                          </div>
                          <span className="font-semibold text-slate-900">
                            {entry.userName || t("systemUser")}
                          </span>
                          <span
                            className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                              entry.action === "created"
                                ? "bg-emerald-100 text-emerald-700"
                                : entry.action === "updated"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-red-100 text-red-700"
                            }`}
                          >
                            {entry.action === "created"
                              ? t("actionCreated")
                              : entry.action === "updated"
                                ? t("actionUpdated")
                                : entry.action}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono shrink-0">
                          {new Date(entry.timestamp).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </span>
                      </div>

                      {/* Changed fields — plain text summary */}
                      {entry.changes &&
                        Object.keys(entry.changes).length > 0 && (() => {
                          const fieldLabelMap: Record<string, string> = {
                            type: t("fieldType"),
                            category: t("fieldCategory"),
                            description: t("fieldDescription"),
                            date: t("fieldDate"),
                            promised_amount: t("fieldPromisedAmount"),
                            given_amount: t("fieldGivenAmount"),
                            fiscal_year: t("fieldFiscalYear"),
                            status: t("fieldStatus"),
                          };
                          return (
                            <p className="border-t border-slate-100 pt-2 text-[10px] text-slate-500 leading-relaxed">
                              {Object.entries(entry.changes)
                                .map(([field, diff]) => {
                                  const label = fieldLabelMap[field] ?? field.replace(/_/g, " ");
                                  return `${label} ${t("changedFrom")} "${String(diff.from ?? "—")}" ${t("changedTo")} "${String(diff.to ?? "—")}"`;
                                })
                                .join(", ")}
                              .
                            </p>
                          );
                        })()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
