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
  CanteenTransaction,
} from "@/lib/canteen";
import { Card, CardContent, Button } from "@heroui/react";
import { Plus, Search, Eye, Edit, Trash2 } from "lucide-react";
import { ConfirmDeleteModal } from "@/components/common/ConfirmDeleteModal";
import { DataTable, Column } from "@/components/common/DataTable";
import { FormInput } from "@/components/common/FormInput";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";

export default function CanteenPage() {
  const t = useTranslations("canteen");
  const locale = useLocale() as "en" | "ml";

  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  const { data: transactions = [], isLoading } = useCanteenTransactions(2026);
  const deleteMutation = useDeleteTransaction();

  const isOpen = Boolean(deletingId);
  const onClose = () => setDeletingId(null);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };
  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    setCurrentPage(1);
  };
  const handleStatusChange = (s: string) => {
    setStatusFilter(s);
    setCurrentPage(1);
  };
  const handleCategoryChange = (c: string) => {
    setCategoryFilter(c);
    setCurrentPage(1);
  };

  const statusOptions: SelectOption<string>[] = [
    { value: "all", label: "All Statuses" },
    { value: "paid", label: "Paid" },
    { value: "partial", label: "Partial" },
    { value: "overdue", label: "Overdue" },
  ];

  const categoryOptions: SelectOption<string>[] = [
    { value: "all", label: "All Categories" },
    ...[...CANTEEN_CATEGORIES.income, ...CANTEEN_CATEGORIES.expense].map((c) => ({
      value: c.id,
      label: c[locale],
    })),
  ];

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

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const paginatedData = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await deleteMutation.mutateAsync(deletingId);
    } catch {
      // Error handled via mutation state
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusChip = (status: TransactionStatus) => {
    switch (status) {
      case "paid":
        return (
          <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            Paid
          </span>
        );
      case "partial":
        return (
          <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60">
            Partial
          </span>
        );
      case "overdue":
        return (
          <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200/60">
            Overdue
          </span>
        );
    }
  };

  const columns: Column<CanteenTransaction>[] = [
    {
      key: "date",
      header: t("date"),
      render: (tx) => (
        <span className="font-mono text-slate-500 text-xs">{tx.date}</span>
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
            <button
              type="button"
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/60 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Eye className="w-3 h-3 text-emerald-600" />
              <span>View</span>
            </button>
          </Link>
          <Link href={`/${locale}/canteen/${tx.$id}/edit`}>
            <button
              type="button"
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200/60 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Edit className="w-3 h-3 text-amber-600" />
              <span>Edit</span>
            </button>
          </Link>
          <button
            type="button"
            onClick={() => setDeletingId(tx.$id)}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200/60 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3 h-3 text-red-600" />
            <span>Delete</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {t("title")}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track income, groceries, wages and community canteen entries
          </p>
        </div>

        <Link href={`/${locale}/canteen/new`}>
          <Button className="bg-emerald-700 hover:bg-emerald-800 font-semibold text-white px-4 py-2.5 rounded-xl text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto">
            <Plus className="w-3.5 h-3.5" />
            <span>{t("newTransaction")}</span>
          </Button>
        </Link>
      </div>

      {/* Tabs & Search Filter Controls */}
      <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Type Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100/80 rounded-xl border border-slate-200/60 w-fit shrink-0">
            <button
              type="button"
              onClick={() => handleTabChange("all")}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === "all"
                  ? "bg-white text-slate-900 shadow-2xs font-bold"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {t("all")}
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("income")}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === "income"
                  ? "bg-white text-emerald-700 shadow-2xs font-bold"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {t("incomeTitle")}
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("expense")}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === "expense"
                  ? "bg-white text-amber-700 shadow-2xs font-bold"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {t("expenseTitle")}
            </button>
          </div>

          {/* Search & CustomSelect Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto">
            <FormInput
              placeholder={t("search")}
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              icon={<Search className="w-4 h-4 text-slate-400" />}
            />

            <CustomSelect
              options={statusOptions}
              value={statusFilter}
              onChange={handleStatusChange}
            />

            <CustomSelect
              options={categoryOptions}
              value={categoryFilter}
              onChange={handleCategoryChange}
            />
          </div>
        </div>
      </Card>

      {/* Main Responsive Table & Mobile Cards */}
      <Card className="border border-slate-200/80 rounded-2xl overflow-hidden md:bg-white md:border md:border-slate-200/80 border-none bg-transparent shadow-none md:shadow-xs p-0">
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={paginatedData}
            keyExtractor={(tx) => tx.$id}
            isLoading={isLoading}
            emptyText="No transactions found"
            ariaLabel="Canteen transactions table"
            pagination={{
              currentPage,
              totalPages,
              pageSize: PAGE_SIZE,
              totalItems: filtered.length,
              onPageChange: setCurrentPage,
            }}
            mobileCardRender={(tx) => (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] uppercase font-bold px-2.5 py-1 rounded-full ${
                        tx.type === "income"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                          : "bg-amber-50 text-amber-700 border border-amber-200/60"
                      }`}
                    >
                      {tx.type}
                    </span>
                    <span className="font-bold text-slate-900 text-xs truncate">
                      {getCategoryLabel(tx.category, locale)}
                    </span>
                  </div>
                  {getStatusChip(tx.status)}
                </div>

                <p className="text-xs text-slate-500">
                  {tx.description || "No description"}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs pt-2.5 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">
                      {t("promisedAmount")}
                    </span>
                    <span className="font-mono text-slate-700">
                      ₹{tx.promised_amount?.toLocaleString("en-IN") || 0}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">
                      {t("givenAmount")}
                    </span>
                    <span className="font-mono font-bold text-slate-900">
                      ₹{tx.given_amount?.toLocaleString("en-IN") || 0}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                  <span className="text-[11px] font-mono text-slate-400">
                    {tx.date}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Link href={`/${locale}/canteen/${tx.$id}`}>
                      <button className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/60 transition-colors flex items-center gap-1">
                        <Eye className="w-3 h-3 text-emerald-600" />
                        <span>View</span>
                      </button>
                    </Link>
                    <Link href={`/${locale}/canteen/${tx.$id}/edit`}>
                      <button className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200/60 transition-colors flex items-center gap-1">
                        <Edit className="w-3 h-3 text-amber-600" />
                        <span>Edit</span>
                      </button>
                    </Link>
                    <button
                      onClick={() => setDeletingId(tx.$id)}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200/60 transition-colors flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3 text-red-600" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          />
        </CardContent>
      </Card>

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

