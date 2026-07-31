"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/react";
import { resetPasswordSchema, ResetPasswordFormData } from "@/schemas/auth";
import { useResetPasswordMutation } from "@/hooks/useAuthMutations";
import { FormInput } from "@/components/common/FormInput";
import { useRouter } from "@/i18n/navigation";
import { Lock, ArrowLeft, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const [success, setSuccess] = useState(false);

  const { mutateAsync: resetPassword, isPending, error: mutationError } = useResetPasswordMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    try {
      await resetPassword({ email, token, newPassword: data.newPassword });
      setSuccess(true);
    } catch {
      // Error handled via mutationError
    }
  };

  if (success) {
    return (
      <div className="space-y-4 text-center py-2">
        <div className="flex justify-center">
          <div className="p-3 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>
        </div>

        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900">Password Reset Complete</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Your admin password has been updated successfully. You can now log in.
          </p>
        </div>

        <div className="pt-2">
          <Button
            type="button"
            onClick={() => router.push("/login")}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg shadow-xs transition-colors text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Sign In</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {mutationError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{mutationError instanceof Error ? mutationError.message : "Failed to reset password"}</span>
        </div>
      )}

      <FormInput
        {...register("newPassword")}
        type="password"
        label="New Password"
        placeholder="••••••••"
        error={errors.newPassword?.message}
        icon={<Lock className="w-4 h-4" />}
      />

      <FormInput
        {...register("confirmPassword")}
        type="password"
        label="Confirm New Password"
        placeholder="••••••••"
        error={errors.confirmPassword?.message}
        icon={<Lock className="w-4 h-4" />}
      />

      <Button
        type="submit"
        isDisabled={isPending}
        className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg shadow-xs transition-colors text-xs flex items-center justify-center gap-2 cursor-pointer"
      >
        {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        <span>{isPending ? "Updating Password..." : "Update Password"}</span>
      </Button>
    </form>
  );
}
