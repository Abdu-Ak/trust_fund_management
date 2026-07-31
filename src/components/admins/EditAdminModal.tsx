"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/react";
import { editAdminSchema, EditAdminFormData } from "@/schemas/admin";
import { useUpdateAdmin, AdminUser } from "@/hooks/useAdmins";
import { FormInput } from "@/components/common/FormInput";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { Loader2, Mail, Phone, User, ShieldCheck, ShieldOff } from "lucide-react";

interface EditAdminModalProps {
  admin: AdminUser | null;
  onClose: () => void;
}

const statusOptions: SelectOption<"active" | "inactive">[] = [
  {
    value: "active",
    label: "Active",
    icon: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
  },
  {
    value: "inactive",
    label: "Inactive",
    icon: <ShieldOff className="w-4 h-4 text-amber-600" />,
  },
];

export function EditAdminModal({ admin, onClose }: EditAdminModalProps) {
  const { mutateAsync: updateAdmin, isPending, error: mutationError } = useUpdateAdmin();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<EditAdminFormData>({
    resolver: zodResolver(editAdminSchema),
    defaultValues: {
      name: admin?.name || "",
      email: admin?.email || "",
      phoneNumber: admin?.phoneNumber || "",
      status: admin?.status || "active",
    },
  });

  useEffect(() => {
    if (admin) {
      reset({
        name: admin.name,
        email: admin.email,
        phoneNumber: admin.phoneNumber || "",
        status: admin.status,
      });
    }
  }, [admin, reset]);

  if (!admin) return null;

  const onSubmit = async (data: EditAdminFormData) => {
    try {
      await updateAdmin({
        id: admin.id,
        updates: {
          name: data.name,
          email: data.email,
          phoneNumber: data.phoneNumber || undefined,
          status: data.status,
        },
      });
      onClose();
    } catch {
      // Handled via mutationError
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200/80 text-slate-900 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900">Edit Admin Account</h3>
        </div>

        {mutationError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            {mutationError instanceof Error ? mutationError.message : "Failed to update admin"}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            {...register("name")}
            label="Full Name"
            placeholder="e.g. John Doe"
            error={errors.name?.message}
            icon={<User className="w-4 h-4 text-slate-400" />}
          />

          <FormInput
            {...register("email")}
            type="email"
            label="Email Address"
            placeholder="user@trustfund.org"
            error={errors.email?.message}
            icon={<Mail className="w-4 h-4 text-slate-400" />}
          />

          <FormInput
            {...register("phoneNumber")}
            type="tel"
            label={
              <span className="flex items-center gap-1">
                Phone Number
                <span className="text-[10px] font-normal text-slate-400">(optional)</span>
              </span>
            }
            placeholder="+91 9876543210"
            error={errors.phoneNumber?.message}
            icon={<Phone className="w-4 h-4 text-slate-400" />}
          />

          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <CustomSelect
                label="Account Status"
                value={field.value}
                onChange={field.onChange}
                options={statusOptions}
                error={errors.status?.message}
              />
            )}
          />

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              onClick={onClose}
              isDisabled={isPending}
              className="text-xs font-medium text-slate-700 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 transition-colors cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isDisabled={isPending}
              className="text-xs font-semibold text-white px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isPending ? "Saving..." : "Save Changes"}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
