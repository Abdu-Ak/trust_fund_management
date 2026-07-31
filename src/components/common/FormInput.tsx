"use client";

import React, { forwardRef, useState } from "react";
import { Input, InputProps } from "@heroui/react";
import { Eye, EyeOff } from "lucide-react";

interface FormInputProps extends Omit<InputProps, "errorMessage" | "label"> {
  label?: React.ReactNode;
  error?: string;
  icon?: React.ReactNode;
  topRightElement?: React.ReactNode;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, icon, topRightElement, className, ...props }, ref) => {
    const isPassword = props.type === "password";
    const [showPassword, setShowPassword] = useState(false);

    const actualType = isPassword ? (showPassword ? "text" : "password") : props.type;

    return (
      <div>
        {label && (
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold text-slate-700">
              {label}
            </label>
            {topRightElement}
          </div>
        )}
        <div className="relative">
          {icon && (
            <div className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 z-10 pointer-events-none flex items-center justify-center">
              {icon}
            </div>
          )}
          <Input
            ref={ref}
            {...props}
            type={actualType}
            className={`w-full ${icon ? "pl-9" : "pl-3"} ${isPassword ? "pr-9" : "pr-3"} py-2 text-xs bg-white border rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors ${
              error
                ? "border-red-500 focus:border-red-600 focus:ring-1 focus:ring-red-600"
                : "border-slate-300 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
            } ${className || ""}`}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="w-4 h-4 text-slate-400 hover:text-slate-600 absolute right-3 top-2.5 z-10 focus:outline-none cursor-pointer flex items-center justify-center"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
        {error && (
          <p className="text-[11px] font-medium text-red-600 mt-1">{error}</p>
        )}
      </div>
    );
  }
);

FormInput.displayName = "FormInput";
