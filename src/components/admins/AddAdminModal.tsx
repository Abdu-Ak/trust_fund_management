"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/react";
import { addAdminSchema, AddAdminFormData } from "@/schemas/admin";
import { useCreateAdmin } from "@/hooks/useAdmins";
import { FormInput } from "@/components/common/FormInput";
import { Loader2, Mail, Phone, User } from "lucide-react";

interface AddAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddAdminModal({ isOpen, onClose }: AddAdminModalProps) {
  const { mutateAsync: createAdmin, isPending, error: mutationError } = useCreateAdmin();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddAdminFormData>({
    resolver: zodResolver(addAdminSchema),
    defaultValues: {
      name: "",
      email: "",
      phoneNumber: "",
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (data: AddAdminFormData) => {
    try {
      await createAdmin({
        name: data.name,
        email: data.email,
        phoneNumber: data.phoneNumber || undefined,
      });
      reset();
      onClose();
    } catch {
      // Handled via mutationError
    }
  };

  const handleCancel = () => {
    reset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 text-slate-900 rounded-xl p-6 max-w-sm w-full space-y-4 shadow-xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900">Add New admin</h3>
        </div>

        {mutationError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
            {mutationError instanceof Error ? mutationError.message : "Failed to add admin"}
          </div>
        )}

        <p className="text-[11px] text-slate-500 -mt-1">
          After adding, the admin can use <span className="font-semibold text-slate-700">Forgot Password</span> on the login page to set their own password.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormInput
            {...register("name")}
            label="Full Name"
            placeholder="e.g. John Doe"
            error={errors.name?.message}
            icon={<User className="w-4 h-4" />}
          />

          <FormInput
            {...register("email")}
            type="email"
            label="Email Address"
            placeholder="user@trustfund.org"
            error={errors.email?.message}
            icon={<Mail className="w-4 h-4" />}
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
            icon={<Phone className="w-4 h-4" />}
          />

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              onClick={handleCancel}
              isDisabled={isPending}
              className="text-xs font-medium text-slate-700 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              isDisabled={isPending}
              className="text-xs font-semibold text-white px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isPending ? "Adding..." : "Add admin"}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
