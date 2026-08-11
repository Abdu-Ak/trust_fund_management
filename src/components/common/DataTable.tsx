"use client";

import React from "react";
import { Skeleton } from "@heroui/react";
import { Inbox, ChevronLeft, ChevronRight } from "lucide-react";
import { MobileCardList } from "@/components/common/MobileCardList";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
  render?: (item: T, index: number) => React.ReactNode;
}

export interface PaginationConfig {
  currentPage: number;
  totalPages: number;
  pageSize?: number;
  totalItems?: number;
  onPageChange: (page: number) => void;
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
  pagination?: PaginationConfig;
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
  pagination,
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

        {/* Pagination Bar */}
        {!isLoading && pagination && pagination.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200/80 bg-slate-50/40 text-xs font-medium text-slate-600">
            <div>
              Showing{" "}
              <span className="font-bold text-slate-900">
                {(pagination.currentPage - 1) * (pagination.pageSize || 10) + 1}
              </span>{" "}
              to{" "}
              <span className="font-bold text-slate-900">
                {Math.min(
                  pagination.currentPage * (pagination.pageSize || 10),
                  pagination.totalItems || data.length
                )}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-900">
                {pagination.totalItems || data.length}
              </span>{" "}
              entries
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={pagination.currentPage <= 1}
                onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-700 transition-colors cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => pagination.onPageChange(page)}
                    className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      page === pagination.currentPage
                        ? "bg-emerald-700 text-white shadow-2xs"
                        : "bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-100/80"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={pagination.currentPage >= pagination.totalPages}
                onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-700 transition-colors cursor-pointer flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Card List View (if mobileCardRender is provided) */}
      {mobileCardRender && (
        <div className="md:hidden space-y-3">
          <MobileCardList
            data={data}
            keyExtractor={keyExtractor}
            renderCard={mobileCardRender}
            isLoading={isLoading}
            emptyText={emptyText}
            emptyIcon={emptyIcon}
            className="md:hidden"
          />

          {!isLoading && pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between gap-2 pt-2 px-1 text-xs font-medium text-slate-600">
              <button
                type="button"
                disabled={pagination.currentPage <= 1}
                onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-700 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <span className="text-xs font-semibold text-slate-700">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={pagination.currentPage >= pagination.totalPages}
                onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-700 cursor-pointer flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
