"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/AuthContext";
import { useAdmins, useDeleteAdmin, AdminUser } from "@/hooks/useAdmins";
import { AddAdminModal } from "@/components/admins/AddAdminModal";
import { EditAdminModal } from "@/components/admins/EditAdminModal";
import { ConfirmDeleteModal } from "@/components/common/ConfirmDeleteModal";
import { DataTable, Column } from "@/components/common/DataTable";
import { Card, CardContent, Button } from "@heroui/react";
import {
  UserPlus,
  ShieldAlert,
  Trash2,
  Pencil,
  ShieldCheck,
  Shield,
} from "lucide-react";

export default function AdminsPage() {
  const t = useTranslations("admins");
  const { user } = useAuth();

  const { data: admins = [], isLoading } = useAdmins();
  const deleteAdminMutation = useDeleteAdmin();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);
  const [deletingAdmin, setDeletingAdmin] = useState<AdminUser | null>(null);

  if (user?.role !== "superadmin") {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <div className="flex justify-center">
          <div className="p-3.5 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/80 shadow-xs">
            <ShieldAlert className="w-8 h-8" />
          </div>
        </div>
        <h2 className="text-base font-bold text-slate-900">
          Access Restricted
        </h2>
        <p className="text-xs text-slate-500">
          Only Superadmins can view and manage system admin accounts.
        </p>
      </div>
    );
  }

  const handleConfirmDelete = async () => {
    if (!deletingAdmin) return;
    try {
      await deleteAdminMutation.mutateAsync(deletingAdmin.id);
    } catch {
      // Error handled via mutation state
    } finally {
      setDeletingAdmin(null);
    }
  };

  const columns: Column<AdminUser>[] = [
    {
      key: "name",
      header: t("name"),
      render: (adm) => (
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs uppercase border border-slate-200/60">
            {adm.name.charAt(0)}
          </div>
          <span>{adm.name}</span>
        </div>
      ),
    },
    {
      key: "email",
      header: t("email"),
      render: (adm) => (
        <span className="text-slate-500 font-mono">{adm.email}</span>
      ),
    },
    {
      key: "role",
      header: t("role"),
      render: (adm) => (
        <span
          className={`inline-flex items-center gap-1 text-[10px] uppercase font-bold px-2.5 py-1 rounded-full ${
            adm.role === "superadmin"
              ? "bg-purple-50 text-purple-700 border border-purple-200/60"
              : "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
          }`}
        >
          {adm.role === "superadmin" ? (
            <ShieldCheck className="w-3 h-3 text-purple-600" />
          ) : (
            <Shield className="w-3 h-3 text-emerald-600" />
          )}
          <span>{adm.role}</span>
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (adm) => (
        <span
          className={`inline-flex items-center text-[10px] uppercase font-bold px-2.5 py-1 rounded-full ${
            adm.status === "active"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
              : "bg-slate-100 text-slate-600 border border-slate-200/60"
          }`}
        >
          {adm.status}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (adm) =>
        adm.role === "superadmin" ? (
          <span className="text-[11px] font-medium text-slate-400 italic">
            Protected
          </span>
        ) : (
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setEditingAdmin(adm)}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-slate-200/80 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Pencil className="w-3 h-3 text-slate-500" />
              <span>Edit</span>
            </button>
            {adm.email !== user?.email && (
              <button
                type="button"
                onClick={() => setDeletingAdmin(adm)}
                disabled={deleteAdminMutation.isPending}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200/80 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3 h-3 text-red-600" />
                <span>Remove</span>
              </button>
            )}
          </div>
        ),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {t("title")}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage admin accounts, roles and system access
          </p>
        </div>

        <Button
          onClick={() => setIsAddOpen(true)}
          className="bg-emerald-700 hover:bg-emerald-800 font-semibold text-white px-4 py-2.5 rounded-xl text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>{t("addAdmin")}</span>
        </Button>
      </div>

      {/* Admin Users Responsive View (Desktop Table + Mobile Cards) */}
      <Card className="border border-slate-200/80 rounded-2xl  overflow-hidden md:bg-white md:border md:border-slate-200/80 border-none bg-transparent shadow-none md:shadow-xs p-0">
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={admins}
            keyExtractor={(adm) => adm.id}
            isLoading={isLoading}
            emptyText="No admin accounts found"
            ariaLabel="Admin accounts table"
            mobileCardRender={(adm) => (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-800 font-bold flex items-center justify-center text-sm uppercase border border-slate-200/80 shrink-0">
                      {adm.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {adm.name}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono truncate">
                        {adm.email}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center text-[10px] uppercase font-bold px-2.5 py-1 rounded-full shrink-0 ${
                      adm.status === "active"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                        : "bg-slate-100 text-slate-600 border border-slate-200/60"
                    }`}
                  >
                    {adm.status}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400 font-medium text-[11px]">
                      Role:
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                        adm.role === "superadmin"
                          ? "bg-purple-50 text-purple-700 border border-purple-200/60"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                      }`}
                    >
                      {adm.role === "superadmin" ? (
                        <ShieldCheck className="w-3 h-3 text-purple-600" />
                      ) : (
                        <Shield className="w-3 h-3 text-emerald-600" />
                      )}
                      <span>{adm.role}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {adm.role === "superadmin" ? (
                      <span className="text-[11px] font-medium text-slate-400 italic">
                        Protected
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditingAdmin(adm)}
                          className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200/80 border border-slate-200/80 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3 text-slate-500" />
                          <span>Edit</span>
                        </button>
                        {adm.email !== user?.email && (
                          <button
                            type="button"
                            onClick={() => setDeletingAdmin(adm)}
                            disabled={deleteAdminMutation.isPending}
                            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200/80 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3 h-3 text-red-600" />
                            <span>Remove</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          />
        </CardContent>
      </Card>

      {/* Reusable Modals */}
      <AddAdminModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} />

      <EditAdminModal
        admin={editingAdmin}
        onClose={() => setEditingAdmin(null)}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingAdmin)}
        onClose={() => setDeletingAdmin(null)}
        onConfirm={handleConfirmDelete}
        title="Remove Admin Account"
        description={`Are you sure you want to remove "${deletingAdmin?.name || deletingAdmin?.email}"? They will permanently lose administrator access to the system.`}
        confirmText="Remove Account"
        isPending={deleteAdminMutation.isPending}
      />
    </div>
  );
}
