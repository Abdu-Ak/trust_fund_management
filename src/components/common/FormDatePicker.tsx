"use client";

import React from "react";
import { DatePicker, DateField, Calendar, Label } from "@heroui/react";
import { parseDate, DateValue } from "@internationalized/date";

export interface FormDatePickerProps {
  label?: React.ReactNode;
  value?: string; // Expecting ISO date format YYYY-MM-DD
  onChange?: (dateString: string) => void;
  error?: string;
  disabled?: boolean;
  isRequired?: boolean;
  className?: string;
}

export function FormDatePicker({
  label,
  value,
  onChange,
  error,
  disabled = false,
  isRequired = false,
  className = "",
}: FormDatePickerProps) {
  let dateValue: DateValue | null = null;
  if (value) {
    try {
      dateValue = parseDate(value);
    } catch {
      dateValue = null;
    }
  }

  const handleDateChange = (val: DateValue | null) => {
    if (!val) {
      onChange?.("");
    } else {
      onChange?.(val.toString());
    }
  };

  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700">
          {label} {isRequired && <span className="text-red-500">*</span>}
        </label>
      )}
      <DatePicker
        name="date"
        value={dateValue}
        onChange={handleDateChange}
        isDisabled={disabled}
        isInvalid={!!error}
        className="w-full"
      >
        <DateField.Group
          fullWidth
          className={`w-full h-10 bg-white hover:bg-slate-50/50 border text-slate-900 text-xs rounded-xl flex items-center justify-between transition-all shadow-none px-0 ${
            error
              ? "border-red-300 focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-500"
              : "border-slate-200 hover:border-slate-300 focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-600"
          }`}
        >
          <DateField.Input className="flex items-center gap-0.5 text-xs font-semibold text-slate-900 pl-3.5! pr-1! py-0!">
            {(segment) => (
              <DateField.Segment
                segment={segment}
                className="px-0.5 py-0.5 rounded focus:bg-emerald-100 focus:text-emerald-900 focus:outline-none data-[placeholder=true]:text-slate-400 data-[placeholder=true]:font-normal"
              />
            )}
          </DateField.Input>
          <DateField.Suffix className="mr-0! pr-3.5! flex items-center justify-center shrink-0">
            <DatePicker.Trigger className="text-slate-400 hover:text-slate-600 cursor-pointer transition-colors focus:outline-none flex items-center justify-center pointer-events-auto">
              <DatePicker.TriggerIndicator className="w-4 h-4 text-slate-400 shrink-0" />
            </DatePicker.Trigger>
          </DateField.Suffix>
        </DateField.Group>
        <DatePicker.Popover className="bg-white border border-slate-200/80 rounded-2xl shadow-xl p-3 z-50">
          <Calendar
            aria-label="Choose date"
            className="rounded-xl bg-white space-y-3"
          >
            <Calendar.Header className="flex items-center justify-between px-1">
              <Calendar.YearPickerTrigger className="text-xs font-bold text-slate-900 hover:bg-slate-100 px-2 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors">
                <Calendar.YearPickerTriggerHeading />
                <Calendar.YearPickerTriggerIndicator className="w-3.5 h-3.5 text-slate-500" />
              </Calendar.YearPickerTrigger>
              <div className="flex items-center gap-1">
                <Calendar.NavButton
                  slot="previous"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer transition-colors"
                />
                <Calendar.NavButton
                  slot="next"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer transition-colors"
                />
              </div>
            </Calendar.Header>
            <Calendar.Grid className="w-full border-collapse">
              <Calendar.GridHeader>
                {(day) => (
                  <Calendar.HeaderCell className="text-[11px] font-semibold text-slate-400 pb-2 text-center">
                    {day}
                  </Calendar.HeaderCell>
                )}
              </Calendar.GridHeader>
              <Calendar.GridBody>
                {(date) => (
                  <Calendar.Cell
                    date={date}
                    className="w-8 h-8 flex items-center justify-center text-xs font-medium rounded-xl text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 data-[selected=true]:bg-emerald-700 data-[selected=true]:text-white data-[selected=true]:font-bold data-[disabled=true]:opacity-30 cursor-pointer transition-colors"
                  />
                )}
              </Calendar.GridBody>
            </Calendar.Grid>
            <Calendar.YearPickerGrid className="w-full border-collapse">
              <Calendar.YearPickerGridBody>
                {({ year }) => (
                  <Calendar.YearPickerCell
                    year={year}
                    className="p-2 text-xs font-medium text-center rounded-xl text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 data-[selected=true]:bg-emerald-700 data-[selected=true]:text-white data-[selected=true]:font-bold cursor-pointer transition-colors"
                  />
                )}
              </Calendar.YearPickerGridBody>
            </Calendar.YearPickerGrid>
          </Calendar>
        </DatePicker.Popover>
      </DatePicker>
      {error && (
        <p className="text-[11px] font-medium text-red-600 mt-1">{error}</p>
      )}
    </div>
  );
}
