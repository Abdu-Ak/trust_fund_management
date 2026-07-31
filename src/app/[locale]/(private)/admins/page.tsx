"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/AuthContext";
import { useAdmins, useDeleteAdmin, AdminUser } from "@/hooks/useAdmins";
import { AddAdminModal } from "@/components/admins/AddAdminModal";
import { EditAdminModal } from "@/components/admins/EditAdminModal";
import { ConfirmDeleteModal } from "@/components/common/ConfirmDeleteModal";
import { Card, CardContent, Skeleton, Button } from "@heroui/react";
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

      {/* Admin Users Table Card */}
      <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton
                  key={i}
                  className="h-12 w-full rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200/80">
                    <th scope="col" className="py-3.5 px-4">
                      {t("name")}
                    </th>
                    <th scope="col" className="py-3.5 px-4">
                      {t("email")}
                    </th>
                    <th scope="col" className="py-3.5 px-4">
                      {t("role")}
                    </th>
                    <th scope="col" className="py-3.5 px-4">
                      Status
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {admins.map((adm) => (
                    <tr
                      key={adm.id}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs uppercase border border-slate-200/60">
                            {adm.name.charAt(0)}
                          </div>
                          <span>{adm.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono whitespace-nowrap">
                        {adm.email}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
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
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center text-[10px] uppercase font-bold px-2.5 py-1 rounded-full ${
                            adm.status === "active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                              : "bg-slate-100 text-slate-600 border border-slate-200/60"
                          }`}
                        >
                          {adm.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {adm.role === "superadmin" ? (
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
                            {adm.email !== user.email && (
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
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
