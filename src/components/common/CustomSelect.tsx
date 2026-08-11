"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

export interface SelectOption<T extends string | number = string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  description?: string;
}

export interface CustomSelectProps<T extends string | number = string> {
  value?: T;
  onChange?: (value: T) => void;
  options: SelectOption<T>[];
  label?: React.ReactNode;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function CustomSelect<T extends string | number = string>({
  value,
  onChange,
  options,
  label,
  placeholder = "Select an option",
  error,
  disabled = false,
  className = "",
}: CustomSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (optionValue: T) => {
    if (disabled) return;
    onChange?.(optionValue);
    setIsOpen(false);
  };

  return (
    <div className={`space-y-1 ${className}`} ref={dropdownRef}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700">
          {label}
        </label>
      )}

      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen((prev) => !prev)}
          className={`w-full h-10 bg-white hover:bg-slate-50/50 border text-slate-900 text-xs rounded-xl px-3.5 flex items-center justify-between transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-none ${
            error
              ? "border-red-300 focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              : "border-slate-200 hover:border-slate-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          }`}
        >
          <div className="flex items-center gap-2 truncate">
            {selectedOption ? (
              <>
                {selectedOption.icon && (
                  <span className="shrink-0 text-slate-500">
                    {selectedOption.icon}
                  </span>
                )}
                <span className="font-semibold text-slate-900 truncate">
                  {selectedOption.label}
                </span>
              </>
            ) : (
              <span className="text-slate-400 font-normal truncate">
                {placeholder}
              </span>
            )}
          </div>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200/80 rounded-xl shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100 max-h-60 overflow-y-auto">
            {options.length === 0 ? (
              <div className="px-3 py-2 text-xs text-slate-400 text-center">
                No options available
              </div>
            ) : (
              options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors cursor-pointer text-left ${
                      isSelected
                        ? "bg-emerald-50 text-emerald-900 font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {opt.icon && (
                        <span
                          className={`shrink-0 ${
                            isSelected ? "text-emerald-600" : "text-slate-400"
                          }`}
                        >
                          {opt.icon}
                        </span>
                      )}
                      <div className="truncate">
                        <div className="truncate">{opt.label}</div>
                        {opt.description && (
                          <div className="text-[10px] text-slate-400 font-normal truncate">
                            {opt.description}
                          </div>
                        )}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 ml-2" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="text-[11px] font-medium text-red-600 mt-1">{error}</p>
      )}
    </div>
  );
}
