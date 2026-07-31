"use client";

import React from "react";
import { Card, Skeleton } from "@heroui/react";
import { Inbox } from "lucide-react";

export interface MobileCardListProps<T> {
  data: T[];
  keyExtractor: (item: T, index: number) => string;
  renderCard: (item: T, index: number) => React.ReactNode;
  isLoading?: boolean;
  emptyText?: string;
  emptyIcon?: React.ReactNode;
  className?: string;
}

export function MobileCardList<T>({
  data,
  keyExtractor,
  renderCard,
  isLoading = false,
  emptyText = "No records found",
  emptyIcon = <Inbox className="w-8 h-8 text-slate-300" />,
  className = "",
}: MobileCardListProps<T>) {
  if (isLoading) {
    return (
      <div className={`space-y-3 ${className}`}>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 w-full rounded-2xl bg-slate-100" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <Card
        className={`bg-white border border-slate-200/80 rounded-2xl p-8 text-center text-xs text-slate-400 shadow-xs ${className}`}
      >
        <div className="flex justify-center mb-2">{emptyIcon}</div>
        <p className="font-medium">{emptyText}</p>
      </Card>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {data.map((item, index) => (
        <Card
          key={keyExtractor(item, index)}
          className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs space-y-3"
        >
          {renderCard(item, index)}
        </Card>
      ))}
    </div>
  );
}
