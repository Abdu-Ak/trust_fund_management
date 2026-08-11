"use client";

import React, { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface FormInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "label"> {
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
      <div className="space-y-1">
        {label && (
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-700">
              {label}
            </label>
            {topRightElement}
          </div>
        )}
        <div className="relative">
          {icon && (
            <div className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 z-10 pointer-events-none flex items-center justify-center">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            {...props}
            type={actualType}
            className={`w-full h-10 ${icon ? "pl-9" : "px-3.5"} ${
              isPassword ? "pr-9" : ""
            } text-xs font-semibold bg-white border rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none shadow-none transition-all ${
              error
                ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                : "border-slate-200 hover:border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
            } ${className || ""}`}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="w-4 h-4 text-slate-400 hover:text-slate-600 absolute right-3.5 top-3 z-10 focus:outline-none cursor-pointer flex items-center justify-center"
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

