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
  CheckCircle2,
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
      <div className="max-w-3xl mx-auto space-y-6 pb-12">
        <Skeleton className="h-10 w-1/3 rounded-lg bg-slate-100" />
        <Skeleton className="h-64 w-full rounded-lg bg-slate-100" />
        <Skeleton className="h-48 w-full rounded-lg bg-slate-100" />
      </div>
    );
  }

  if (!tx) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Record Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested transaction ID does not exist.
        </p>
        <Link href={`/${currentLocale}/canteen`}>
          <button className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-4 py-2 rounded-lg text-xs transition-colors">
            Return to Canteen
          </button>
        </Link>
      </div>
    );
  }

  const historyEntries = parseHistory(tx.history || []);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Navigation Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-slate-600 hover:text-slate-900 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white border border-slate-200 shadow-2xs hover:bg-slate-50 transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <Link href={`/${currentLocale}/canteen/${tx.$id}/edit`}>
          <button className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-4 py-2 rounded-lg text-xs shadow-xs transition-colors flex items-center gap-1.5">
            <Edit3 className="w-3.5 h-3.5" />
            <span>{t("editTransaction")}</span>
          </button>
        </Link>
      </div>

      {/* Main Details Card */}
      <Card className="bg-white border border-slate-200 rounded-lg shadow-2xs">
        <CardContent className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                    tx.type === "income"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {tx.type}
                </span>
                <h1 className="text-lg font-bold text-slate-900">
                  {getCategoryLabel(tx.category, currentLocale)}
                </h1>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {tx.description || "No detailed note"}
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 flex items-center justify-end gap-1">
                <Calendar className="w-3 h-3" />
                <span>Date</span>
              </span>
              <span className="font-mono text-xs text-slate-800 font-semibold">
                {tx.date}
              </span>
            </div>
          </div>

          {/* Amount Overview Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block mb-1">
                {t("promisedAmount")}
              </span>
              <span className="text-base font-bold font-mono text-slate-800">
                ₹{tx.promised_amount?.toLocaleString("en-IN") || 0}
              </span>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block mb-1">
                {t("givenAmount")}
              </span>
              <span className="text-base font-bold font-mono text-emerald-700">
                ₹{tx.given_amount?.toLocaleString("en-IN") || 0}
              </span>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block mb-1">Status</span>
              <span
                className={`inline-block text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                  tx.status === "paid"
                    ? "bg-emerald-100 text-emerald-800"
                    : tx.status === "partial"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-red-100 text-red-800"
                }`}
              >
                {tx.status}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit History Log Timeline */}
      <Card className="bg-white border border-slate-200 rounded-lg shadow-2xs">
        <CardContent className="p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <History className="w-4 h-4 text-emerald-700" />
            <span>{t("history")}</span>
          </h2>

          {historyEntries.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">{t("noHistory")}</p>
          ) : (
            <div className="relative pl-6 space-y-4 border-l-2 border-slate-200">
              {historyEntries.map((entry, idx) => (
                <div key={idx} className="relative">
                  {/* Circle Indicator */}
                  <span className="absolute -left-7.75 top-1 w-3.5 h-3.5 rounded-full bg-emerald-600 ring-4 ring-white" />
                  <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">
                        {entry.userName || "System User"}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-slate-600 capitalize">
                      Action:{" "}
                      <span className="text-emerald-700 font-medium">
                        {entry.action}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
