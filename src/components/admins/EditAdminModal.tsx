"use client";

import React, { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/react";
import { editAdminSchema, EditAdminFormData } from "@/schemas/admin";
import { useUpdateAdmin, AdminUser } from "@/hooks/useAdmins";
import { FormInput } from "@/components/common/FormInput";
import {
  Loader2,
  Mail,
  Phone,
  User,
  ChevronDown,
  Check,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";

interface EditAdminModalProps {
  admin: AdminUser | null;
  onClose: () => void;
}

export function EditAdminModal({ admin, onClose }: EditAdminModalProps) {
  const {
    mutateAsync: updateAdmin,
    isPending,
    error: mutationError,
  } = useUpdateAdmin();
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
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

  const currentStatus = watch("status");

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

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsSelectOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
          <h3 className="text-sm font-bold text-slate-900">
            Edit Admin Account
          </h3>
        </div>

        {mutationError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            {mutationError instanceof Error
              ? mutationError.message
              : "Failed to update admin"}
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
                <span className="text-[10px] font-normal text-slate-400">
                  (optional)
                </span>
              </span>
            }
            placeholder="+91 9876543210"
            error={errors.phoneNumber?.message}
            icon={<Phone className="w-4 h-4 text-slate-400" />}
          />

          {/* Custom Sleek Status Select Dropdown */}
          <div className="space-y-1" ref={dropdownRef}>
            <label className="block text-xs font-semibold text-slate-700">
              Account Status
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsSelectOpen((prev) => !prev)}
                className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200 text-slate-900 text-xs rounded-xl px-3.5 py-2.5 flex items-center justify-between transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
              >
                <div className="flex items-center gap-2">
                  {currentStatus === "active" ? (
                    <>
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span className="font-semibold text-slate-900">
                        Active
                      </span>
                    </>
                  ) : (
                    <>
                      <ShieldOff className="w-4 h-4 text-amber-600" />
                      <span className="font-semibold text-slate-900">
                        Inactive
                      </span>
                    </>
                  )}
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isSelectOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isSelectOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200/80 rounded-xl shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <button
                    type="button"
                    onClick={() => {
                      setValue("status", "active");
                      setIsSelectOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors cursor-pointer ${
                      currentStatus === "active"
                        ? "bg-emerald-50 text-emerald-900 font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Active</span>
                    </div>
                    {currentStatus === "active" && (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setValue("status", "inactive");
                      setIsSelectOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors cursor-pointer ${
                      currentStatus === "inactive"
                        ? "bg-amber-50 text-amber-900 font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldOff className="w-4 h-4 text-amber-600" />
                      <span>Inactive</span>
                    </div>
                    {currentStatus === "inactive" && (
                      <Check className="w-3.5 h-3.5 text-amber-600" />
                    )}
                  </button>
                </div>
              )}
            </div>
            {errors.status && (
              <p className="text-[11px] font-medium text-red-600 mt-1">
                {errors.status.message}
              </p>
            )}
          </div>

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
