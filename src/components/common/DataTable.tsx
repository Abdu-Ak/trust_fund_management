"use client";

import React from "react";
import { Skeleton } from "@heroui/react";
import { Inbox } from "lucide-react";
import { MobileCardList } from "@/components/common/MobileCardList";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
  render?: (item: T, index: number) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T, index: number) => string;
  isLoading?: boolean;
  emptyText?: string;
  emptyIcon?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
  /** Optional custom card renderer for mobile screens (md:hidden) */
  mobileCardRender?: (item: T, index: number) => React.ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  emptyText = "No data available",
  emptyIcon = <Inbox className="w-8 h-8 text-slate-300" />,
  ariaLabel = "Data table",
  className = "",
  mobileCardRender,
}: DataTableProps<T>) {
  return (
    <>
      {/* Desktop Table View */}
      <div className={mobileCardRender ? "hidden md:block" : ""}>
        {isLoading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <div className="flex justify-center">{emptyIcon}</div>
            <p className="text-xs font-medium text-slate-400">{emptyText}</p>
          </div>
        ) : (
          <div className={`w-full overflow-x-auto ${className}`}>
            <table aria-label={ariaLabel} className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200/80">
                  {columns.map((col) => {
                    const alignClass =
                      col.align === "center"
                        ? "text-center"
                        : col.align === "right"
                        ? "text-right"
                        : "text-left";
                    return (
                      <th
                        key={col.key}
                        scope="col"
                        className={`py-3.5 px-4 font-bold uppercase text-[11px] text-slate-500 ${alignClass} ${
                          col.className || ""
                        }`}
                      >
                        {col.header}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((item, index) => (
                  <tr
                    key={keyExtractor(item, index)}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    {columns.map((col) => {
                      const alignClass =
                        col.align === "center"
                          ? "text-center"
                          : col.align === "right"
                          ? "text-right"
                          : "text-left";
                      return (
                        <td
                          key={col.key}
                          className={`py-3.5 px-4 whitespace-nowrap ${alignClass} ${
                            col.className || ""
                          }`}
                        >
                          {col.render
                            ? col.render(item, index)
                            : String((item as Record<string, unknown>)[col.key] ?? "")}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Mobile Card List View (if mobileCardRender is provided) */}
      {mobileCardRender && (
        <MobileCardList
          data={data}
          keyExtractor={keyExtractor}
          renderCard={mobileCardRender}
          isLoading={isLoading}
          emptyText={emptyText}
          emptyIcon={emptyIcon}
          className="md:hidden"
        />
      )}
    </>
  );
}
