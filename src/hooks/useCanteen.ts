"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import {
  tablesDB,
  APPWRITE_DATABASE_ID,
  CANTEEN_TABLE_ID,
} from "@/lib/appwrite";
import {
  CanteenTransaction,
  TransactionType,
  TransactionStatus,
  computeStatus,
} from "@/lib/canteen";

// Sample initial data for presentation / demo when Appwrite keys are not connected yet
const INITIAL_DEMO_TRANSACTIONS: CanteenTransaction[] = [
  {
    $id: "tx-1",
    $createdAt: "2026-07-20T10:00:00Z",
    $updatedAt: "2026-07-20T10:00:00Z",
    type: "income",
    category: "annual_offer",
    description: "Annual offer contribution from Area 1 members",
    date: "2026-07-15",
    promised_amount: 50000,
    given_amount: 50000,
    status: "paid",
    history: [
      JSON.stringify({
        userId: "user-1",
        userName: "Super Admin",
        action: "created",
        timestamp: "2026-07-20T10:00:00Z",
      }),
    ],
    created_by: "Super Admin",
    fiscal_year: 2026,
  },
  {
    $id: "tx-2",
    $createdAt: "2026-07-22T14:30:00Z",
    $updatedAt: "2026-07-22T14:30:00Z",
    type: "income",
    category: "special_offer",
    description: "Festival food stall special collection",
    date: "2026-07-18",
    promised_amount: 35000,
    given_amount: 20000,
    status: "partial",
    history: [
      JSON.stringify({
        userId: "user-2",
        userName: "Canteen Admin",
        action: "created",
        timestamp: "2026-07-22T14:30:00Z",
      }),
    ],
    created_by: "Canteen Admin",
    fiscal_year: 2026,
  },
  {
    $id: "tx-3",
    $createdAt: "2026-07-25T09:15:00Z",
    $updatedAt: "2026-07-25T09:15:00Z",
    type: "expense",
    category: "groceries",
    description: "Monthly rice, oil and spices stock",
    date: "2026-07-24",
    promised_amount: 18500,
    given_amount: 18500,
    status: "paid",
    history: [
      JSON.stringify({
        userId: "user-2",
        userName: "Canteen Admin",
        action: "created",
        timestamp: "2026-07-25T09:15:00Z",
      }),
    ],
    created_by: "Canteen Admin",
    fiscal_year: 2026,
  },
  {
    $id: "tx-4",
    $createdAt: "2026-07-26T11:00:00Z",
    $updatedAt: "2026-07-26T11:00:00Z",
    type: "expense",
    category: "wages",
    description: "Chef and assistant wages for July week 3",
    date: "2026-07-26",
    promised_amount: 12000,
    given_amount: 0,
    status: "overdue",
    history: [
      JSON.stringify({
        userId: "user-1",
        userName: "Super Admin",
        action: "created",
        timestamp: "2026-07-26T11:00:00Z",
      }),
    ],
    created_by: "Super Admin",
    fiscal_year: 2026,
  },
  {
    $id: "tx-5",
    $createdAt: "2026-07-27T08:00:00Z",
    $updatedAt: "2026-07-27T08:00:00Z",
    type: "expense",
    category: "chicken",
    description: "Fresh chicken supply for Sunday special meal",
    date: "2026-07-27",
    promised_amount: 8400,
    given_amount: 8400,
    status: "paid",
    history: [
      JSON.stringify({
        userId: "user-2",
        userName: "Canteen Admin",
        action: "created",
        timestamp: "2026-07-27T08:00:00Z",
      }),
    ],
    created_by: "Canteen Admin",
    fiscal_year: 2026,
  },
];

const LOCAL_STORAGE_KEY = "trust_fund_canteen_txs_v1";

function getStoredTransactions(): CanteenTransaction[] {
  if (typeof window === "undefined") return INITIAL_DEMO_TRANSACTIONS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify(INITIAL_DEMO_TRANSACTIONS),
      );
      return INITIAL_DEMO_TRANSACTIONS;
    }
    return JSON.parse(raw) as CanteenTransaction[];
  } catch {
    return INITIAL_DEMO_TRANSACTIONS;
  }
}

function saveStoredTransactions(txs: CanteenTransaction[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(txs));
  } catch {
    // Ignore storage errors
  }
}

export function useCanteenTransactions(fiscalYear?: number) {
  return useQuery({
    queryKey: ["canteen_transactions", fiscalYear],
    queryFn: async (): Promise<CanteenTransaction[]> => {
      // Simulate network latency so Skeleton components animate nicely
      await new Promise((res) => setTimeout(res, 400));

      if (
        process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID &&
        process.env.NEXT_PUBLIC_APPWRITE_CANTEEN_COLLECTION_ID
      ) {
        try {
          const res = await tablesDB.listRows({
            databaseId: APPWRITE_DATABASE_ID,
            tableId: CANTEEN_TABLE_ID,
          });
          const docs = res.rows as unknown as CanteenTransaction[];
          return fiscalYear
            ? docs.filter((d) => d.fiscal_year === fiscalYear)
            : docs;
        } catch {
          // Fall back to local store
        }
      }

      const list = getStoredTransactions();
      return fiscalYear
        ? list.filter((t) => t.fiscal_year === fiscalYear)
        : list;
    },
  });
}

export function useCanteenTransaction(id: string) {
  return useQuery({
    queryKey: ["canteen_transaction", id],
    queryFn: async (): Promise<CanteenTransaction | null> => {
      await new Promise((res) => setTimeout(res, 300));
      const list = getStoredTransactions();
      return list.find((t) => t.$id === id) || null;
    },
    enabled: Boolean(id),
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      payload: Omit<
        CanteenTransaction,
        "$id" | "$createdAt" | "$updatedAt" | "status" | "history"
      >,
    ): Promise<CanteenTransaction> => {
      const status = computeStatus(
        payload.promised_amount,
        payload.given_amount,
      );
      const newTx: CanteenTransaction = {
        ...payload,
        $id: "tx-" + Date.now(),
        $createdAt: new Date().toISOString(),
        $updatedAt: new Date().toISOString(),
        status,
        history: [
          JSON.stringify({
            userId: "user-current",
            userName: payload.created_by || "Admin User",
            action: "created",
            timestamp: new Date().toISOString(),
          }),
        ],
      };

      const list = getStoredTransactions();
      const updated = [newTx, ...list];
      saveStoredTransactions(updated);
      return newTx;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["canteen_transactions"] });
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
      editorName = "Admin User",
    }: {
      id: string;
      updates: Partial<CanteenTransaction>;
      editorName?: string;
    }): Promise<CanteenTransaction> => {
      const list = getStoredTransactions();
      const existingIndex = list.findIndex((t) => t.$id === id);
      if (existingIndex === -1) throw new Error("Transaction not found");

      const existing = list[existingIndex];
      const promised =
        updates.promised_amount !== undefined
          ? updates.promised_amount
          : existing.promised_amount;
      const given =
        updates.given_amount !== undefined
          ? updates.given_amount
          : existing.given_amount;
      const status = computeStatus(promised, given);

      const historyLog = [
        ...existing.history,
        JSON.stringify({
          userId: "user-current",
          userName: editorName,
          action: "updated",
          timestamp: new Date().toISOString(),
          changes: updates,
        }),
      ];

      const updatedTx: CanteenTransaction = {
        ...existing,
        ...updates,
        status,
        history: historyLog,
        $updatedAt: new Date().toISOString(),
      };

      list[existingIndex] = updatedTx;
      saveStoredTransactions(list);
      return updatedTx;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["canteen_transactions"] });
      queryClient.invalidateQueries({
        queryKey: ["canteen_transaction", variables.id],
      });
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const list = getStoredTransactions();
      const filtered = list.filter((t) => t.$id !== id);
      saveStoredTransactions(filtered);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["canteen_transactions"] });
    },
  });
}
