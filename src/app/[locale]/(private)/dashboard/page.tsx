"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { useCanteenTransactions, useAvailableYears } from "@/hooks/useCanteen";
import { getCategoryLabel } from "@/lib/canteen";
import { Card, CardContent, Skeleton } from "@heroui/react";
import {
  TrendingUp,
  Wallet,
  ShoppingBag,
  AlertTriangle,
  Plus,
  ArrowRight,
} from "lucide-react";

export default function DashboardPage() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const t = useTranslations("dashboard");
  const locale = useLocale() as "en" | "ml";

  const { data: availableYears = [], isLoading: yearsLoading } =
    useAvailableYears();
  const { data: transactions = [], isLoading } =
    useCanteenTransactions(selectedYear);

  // Compute metrics
  const incomeTxs = transactions.filter((t) => t.type === "income");
  const expenseTxs = transactions.filter((t) => t.type === "expense");

  const revenuePromised = incomeTxs.reduce(
    (sum, t) => sum + (t.promised_amount || 0),
    0
  );
  const revenueReceived = incomeTxs.reduce(
    (sum, t) => sum + (t.given_amount || 0),
    0
  );
  const totalExpenses = expenseTxs.reduce(
    (sum, t) => sum + (t.given_amount || 0),
    0
  );

  const overdueAmount = transactions.reduce((sum, t) => {
    const diff = (t.promised_amount || 0) - (t.given_amount || 0);
    return diff > 0 ? sum + diff : sum;
  }, 0);

  // Category breakdown calculation
  const categoryTotals: Record<string, number> = {};
  transactions.forEach((t) => {
    categoryTotals[t.category] =
      (categoryTotals[t.category] || 0) + (t.given_amount || 0);
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {t("title")}
          </h1>
          <p className="text-xs text-slate-500">
            Overview of community canteen finances &amp; active records
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-36">
            {yearsLoading ? (
              <Skeleton className="h-8 w-full rounded-lg bg-slate-100" />
            ) : (
              <select
                value={selectedYear}
                onChange={(e) =>
                  setSelectedYear(Number(e.target.value) || currentYear)
                }
                aria-label={t("filterYear")}
                className="w-full bg-white border border-slate-300 text-slate-800 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-600 transition-colors cursor-pointer shadow-2xs font-medium"
              >
                {availableYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            )}
          </div>

          <Link href={`/${locale}/canteen/new`}>
            <button className="bg-emerald-700 hover:bg-emerald-800 font-semibold text-white px-3.5 py-2 rounded-lg text-xs shadow-xs transition-colors flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              <span>New Transaction</span>
            </button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Revenue Promised */}
        <Card className="bg-white border border-slate-200 rounded-lg shadow-2xs p-1">
          <CardContent className="space-y-2 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t("revenuePromised")}
              </span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>

            {isLoading ? (
              <Skeleton className="h-7 w-3/4 rounded-md bg-slate-100" />
            ) : (
              <div className="text-2xl font-bold text-slate-900">
                ₹{revenuePromised.toLocaleString("en-IN")}
              </div>
            )}
            <p className="text-[11px] text-slate-500">
              Total expected income commitments
            </p>
          </CardContent>
        </Card>

        {/* KPI 2: Revenue Received */}
        <Card className="bg-white border border-slate-200 rounded-lg shadow-2xs p-1">
          <CardContent className="space-y-2 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t("revenueReceived")}
              </span>
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800">
                <Wallet className="w-4 h-4" />
              </div>
            </div>

            {isLoading ? (
              <Skeleton className="h-7 w-3/4 rounded-md bg-slate-100" />
            ) : (
              <div className="text-2xl font-bold text-emerald-700">
                ₹{revenueReceived.toLocaleString("en-IN")}
              </div>
            )}
            <p className="text-[11px] text-slate-500">
              Actual collected income funds
            </p>
          </CardContent>
        </Card>

        {/* KPI 3: Total Expenses */}
        <Card className="bg-white border border-slate-200 rounded-lg shadow-2xs p-1">
          <CardContent className="space-y-2 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t("totalExpenses")}
              </span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>

            {isLoading ? (
              <Skeleton className="h-7 w-3/4 rounded-md bg-slate-100" />
            ) : (
              <div className="text-2xl font-bold text-amber-700">
                ₹{totalExpenses.toLocaleString("en-IN")}
              </div>
            )}
            <p className="text-[11px] text-slate-500">
              Groceries, wages &amp; utilities
            </p>
          </CardContent>
        </Card>

        {/* KPI 4: Overdue Amount */}
        <Card className="bg-white border border-slate-200 rounded-lg shadow-2xs p-1">
          <CardContent className="space-y-2 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t("overdueAmount")}
              </span>
              <div className="p-2 rounded-lg bg-red-50 text-red-600">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>

            {isLoading ? (
              <Skeleton className="h-7 w-3/4 rounded-md bg-slate-100" />
            ) : (
              <div className="text-2xl font-bold text-red-600">
                ₹{overdueAmount.toLocaleString("en-IN")}
              </div>
            )}
            <p className="text-[11px] text-slate-500">
              Pending unpaid commitments
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expense Balance Visual */}
        <Card className="bg-white border border-slate-200 rounded-lg shadow-2xs">
          <CardContent className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              {t("incomeVsExpense")}
            </h3>

            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-6 w-full rounded-md bg-slate-100" />
                <Skeleton className="h-12 w-full rounded-md bg-slate-100" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-emerald-700">
                      Income: ₹{revenueReceived.toLocaleString("en-IN")}
                    </span>
                    <span className="text-amber-700">
                      Expenses: ₹{totalExpenses.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {/* Dual Bar */}
                  <div className="h-3.5 bg-slate-100 rounded-lg overflow-hidden flex">
                    <div
                      style={{
                        width: `${
                          revenueReceived + totalExpenses > 0
                            ? (revenueReceived /
                                (revenueReceived + totalExpenses)) *
                              100
                            : 50
                        }%`,
                      }}
                      className="bg-emerald-600 transition-all duration-500"
                    />
                    <div
                      style={{
                        width: `${
                          revenueReceived + totalExpenses > 0
                            ? (totalExpenses /
                                (revenueReceived + totalExpenses)) *
                              100
                            : 50
                        }%`,
                      }}
                      className="bg-amber-500 transition-all duration-500"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex justify-between items-center">
                  <span className="text-xs text-slate-600 font-medium">
                    Net Cash Position
                  </span>
                  <span
                    className={`text-base font-bold ${
                      revenueReceived - totalExpenses >= 0
                        ? "text-emerald-700"
                        : "text-red-600"
                    }`}
                  >
                    ₹{(revenueReceived - totalExpenses).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card className="bg-white border border-slate-200 rounded-lg shadow-2xs">
          <CardContent className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              {t("categoryBreakdown")}
            </h3>

            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton
                    key={i}
                    className="h-8 w-full rounded-md bg-slate-100"
                  />
                ))}
              </div>
            ) : Object.keys(categoryTotals).length === 0 ? (
              <div className="text-xs text-slate-400 py-6 text-center">
                No transaction category data available
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {Object.entries(categoryTotals).map(([catId, amount]) => (
                  <div
                    key={catId}
                    className="flex justify-between items-center p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                  >
                    <span className="font-medium text-slate-700">
                      {getCategoryLabel(catId, locale)}
                    </span>
                    <span className="font-bold text-emerald-700">
                      ₹{amount.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Canteen Activity Table Preview */}
      <Card className="bg-white border border-slate-200 rounded-lg shadow-2xs">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Recent Transactions
            </h3>
            <Link href={`/${locale}/canteen`}>
              <button className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1">
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton
                  key={i}
                  className="h-10 w-full rounded-md bg-slate-100"
                />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {transactions.slice(0, 5).map((tx) => (
                <div
                  key={tx.$id}
                  className="py-3 flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {getCategoryLabel(tx.category, locale)}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                          tx.type === "income"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {tx.type}
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px] truncate max-w-xs sm:max-w-md">
                      {tx.description}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="font-bold text-slate-900">
                      ₹{tx.given_amount.toLocaleString("en-IN")}
                    </div>
                    <span className="text-[10px] text-slate-400">{tx.date}</span>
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
