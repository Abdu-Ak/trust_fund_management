"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import {
  useCanteenTransactions,
  useDeleteTransaction,
} from "@/hooks/useCanteen";
import {
  CANTEEN_CATEGORIES,
  getCategoryLabel,
  TransactionStatus,
} from "@/lib/canteen";
import { Card, CardContent, Input, Skeleton } from "@heroui/react";
import { Plus, Search, Eye, Edit, Trash2 } from "lucide-react";
import { ConfirmDeleteModal } from "@/components/common/ConfirmDeleteModal";
import { DataTable, Column } from "@/components/common/DataTable";

export default function CanteenPage() {
  const t = useTranslations("canteen");
  const locale = useLocale() as "en" | "ml";

  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: transactions = [], isLoading } = useCanteenTransactions(2026);
  const deleteMutation = useDeleteTransaction();

  const isOpen = Boolean(deletingId);
  const onOpen = () => {};
  const onClose = () => setDeletingId(null);

  const filtered = transactions.filter((tx) => {
    if (activeTab !== "all" && tx.type !== activeTab) return false;
    if (statusFilter !== "all" && tx.status !== statusFilter) return false;
    if (categoryFilter !== "all" && tx.category !== categoryFilter)
      return false;
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      const matchDesc = tx.description?.toLowerCase().includes(q);
      const matchCat = getCategoryLabel(tx.category, locale)
        .toLowerCase()
        .includes(q);
      if (!matchDesc && !matchCat) return false;
    }
    return true;
  });

  const handleDelete = async () => {
    if (!deletingId) return;
    await deleteMutation.mutateAsync(deletingId);
    setDeletingId(null);
    onClose();
  };

  const getStatusChip = (status: TransactionStatus) => {
    switch (status) {
      case "paid":
        return (
          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
            Paid
          </span>
        );
      case "partial":
        return (
          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
            Partial
          </span>
        );
      case "overdue":
        return (
          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-red-100 text-red-800">
            Overdue
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {t("title")}
          </h1>
          <p className="text-xs text-slate-500">
            Track income, groceries, wages and community canteen entries
          </p>
        </div>

        <Link href={`/${locale}/canteen/new`}>
          <button className="bg-emerald-700 hover:bg-emerald-800 font-semibold text-white px-3.5 py-2 rounded-lg text-xs shadow-xs transition-colors flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>{t("newTransaction")}</span>
          </button>
        </Link>
      </div>

      {/* Tabs & Search Filter Controls */}
      <Card className="bg-white border border-slate-200 rounded-lg shadow-2xs p-2">
        <CardContent className="space-y-4 p-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Type Tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-100/80 rounded-xl border border-slate-200/60 w-fit">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === "all"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {t("all")}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("income")}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === "income"
                    ? "bg-white text-emerald-700 shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {t("incomeTitle")}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("expense")}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === "expense"
                    ? "bg-white text-amber-700 shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {t("expenseTitle")}
              </button>
            </div>

            {/* Search & Select Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full md:w-auto">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <Input
                  placeholder={t("search")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value || "all")}
                aria-label={t("filterByStatus")}
                className="w-full bg-white border border-slate-300 text-slate-800 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-600 transition-colors cursor-pointer shadow-2xs font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="overdue">Overdue</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value || "all")}
                aria-label={t("filterByCategory")}
                className="w-full bg-white border border-slate-300 text-slate-800 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-600 transition-colors cursor-pointer shadow-2xs font-medium"
              >
                <option value="all">All Categories</option>
                {[
                  ...CANTEEN_CATEGORIES.income,
                  ...CANTEEN_CATEGORIES.expense,
                ].map((c) => (
                  <option key={c.id} value={c.id}>
                    {c[locale]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Desktop Table View */}
      <div className="hidden md:block">
        <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden hidden md:block">
          <CardContent className="p-0">
            <DataTable
              columns={[
                {
                  key: "date",
                  header: t("date"),
                  render: (tx) => (
                    <span className="font-mono text-slate-500">{tx.date}</span>
                  ),
                },
                {
                  key: "type",
                  header: t("type"),
                  render: (tx) => (
                    <span
                      className={`inline-flex items-center text-[10px] uppercase font-bold px-2.5 py-1 rounded-full ${
                        tx.type === "income"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                          : "bg-amber-50 text-amber-700 border border-amber-200/60"
                      }`}
                    >
                      {tx.type}
                    </span>
                  ),
                },
                {
                  key: "category",
                  header: t("category"),
                  render: (tx) => (
                    <span className="font-semibold text-slate-900">
                      {getCategoryLabel(tx.category, locale)}
                    </span>
                  ),
                },
                {
                  key: "description",
                  header: t("description"),
                  render: (tx) => (
                    <span className="text-slate-500 max-w-xs truncate block">
                      {tx.description || "-"}
                    </span>
                  ),
                },
                {
                  key: "promised_amount",
                  header: t("promisedAmount"),
                  align: "right",
                  render: (tx) => (
                    <span className="font-mono text-slate-600">
                      ₹{tx.promised_amount?.toLocaleString("en-IN") || 0}
                    </span>
                  ),
                },
                {
                  key: "given_amount",
                  header: t("givenAmount"),
                  align: "right",
                  render: (tx) => (
                    <span className="font-mono font-bold text-slate-900">
                      ₹{tx.given_amount?.toLocaleString("en-IN") || 0}
                    </span>
                  ),
                },
                {
                  key: "status",
                  header: t("status"),
                  align: "center",
                  render: (tx) => getStatusChip(tx.status),
                },
                {
                  key: "actions",
                  header: "Actions",
                  align: "right",
                  render: (tx) => (
                    <div className="flex items-center justify-end gap-1.5">
                      <Link href={`/${locale}/canteen/${tx.$id}`}>
                        <button className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors flex items-center gap-1 cursor-pointer">
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>
                      </Link>
                      <Link href={`/${locale}/canteen/${tx.$id}/edit`}>
                        <button className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors flex items-center gap-1 cursor-pointer">
                          <Edit className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      </Link>
                      <button
                        onClick={() => {
                          setDeletingId(tx.$id);
                        }}
                        className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-red-50 text-red-700 hover:bg-red-100 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  ),
                },
              ]}
              data={filtered}
              keyExtractor={(tx) => tx.$id}
              isLoading={isLoading}
              emptyText="No matching transactions found."
              ariaLabel="Canteen transactions table"
            />
          </CardContent>
        </Card>
      </div>

      {/* Mobile Card List View */}
      <div className="block md:hidden space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                className="h-28 w-full rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            No matching transactions found.
          </div>
        ) : (
          filtered.map((tx) => (
            <Card
              key={tx.$id}
              className="bg-white border border-slate-200 rounded-lg p-4 shadow-2xs space-y-3"
            >
              <div className="flex items-center justify-between">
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
                  <span className="font-bold text-slate-900 text-xs">
                    {getCategoryLabel(tx.category, locale)}
                  </span>
                </div>
                {getStatusChip(tx.status)}
              </div>

              <p className="text-xs text-slate-500">
                {tx.description || "No description"}
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 block">
                    {t("promisedAmount")}
                  </span>
                  <span className="font-mono text-slate-700">
                    ₹{tx.promised_amount?.toLocaleString("en-IN") || 0}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">
                    {t("givenAmount")}
                  </span>
                  <span className="font-mono font-bold text-slate-900">
                    ₹{tx.given_amount?.toLocaleString("en-IN") || 0}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-[10px] text-slate-400">{tx.date}</span>
                <div className="flex items-center gap-1.5">
                  <Link href={`/${locale}/canteen/${tx.$id}`}>
                    <button className="text-[11px] font-semibold px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors">
                      Details
                    </button>
                  </Link>
                  <Link href={`/${locale}/canteen/${tx.$id}/edit`}>
                    <button className="text-[11px] font-semibold px-2 py-1 rounded-md bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors">
                      Edit
                    </button>
                  </Link>
                  <button
                    onClick={() => setDeletingId(tx.$id)}
                    className="text-[11px] font-semibold px-2 py-1 rounded-md bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={isOpen}
        onClose={onClose}
        onConfirm={handleDelete}
        title="Delete Transaction"
        description={t("confirmDelete")}
        confirmText="Delete"
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}
