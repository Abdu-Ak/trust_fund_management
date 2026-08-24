"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  tablesDB,
  APPWRITE_DATABASE_ID,
  CANTEEN_TABLE_ID,
} from "@/lib/appwrite";
import { ID } from "appwrite";
import {
  CanteenTransaction,
  HistoryEntry,
  computeStatus,
} from "@/lib/canteen";



export function useCanteenTransactions(fiscalYear?: number) {
  return useQuery({
    queryKey: ["canteen_transactions", fiscalYear],
    queryFn: async (): Promise<CanteenTransaction[]> => {
      if (!APPWRITE_DATABASE_ID || !CANTEEN_TABLE_ID) {
        return [];
      }

      try {
        const res = await tablesDB.listRows({
          databaseId: APPWRITE_DATABASE_ID,
          tableId: CANTEEN_TABLE_ID,
        });
        const docs = (res.rows || []) as unknown as CanteenTransaction[];
        return fiscalYear
          ? docs.filter((d) => d.fiscal_year === fiscalYear)
          : docs;
      } catch (err) {
        console.error("Failed to fetch canteen transactions from Appwrite:", err);
        return [];
      }
    },
  });
}

export function useCanteenTransaction(id: string) {
  return useQuery({
    queryKey: ["canteen_transaction", id],
    queryFn: async (): Promise<CanteenTransaction | null> => {
      if (!APPWRITE_DATABASE_ID || !CANTEEN_TABLE_ID || !id) {
        return null;
      }

      try {
        const row = await tablesDB.getRow({
          databaseId: APPWRITE_DATABASE_ID,
          tableId: CANTEEN_TABLE_ID,
          rowId: id,
        });
        return (row as unknown as CanteenTransaction) || null;
      } catch (err) {
        console.error("Failed to fetch canteen transaction from Appwrite:", err);
        return null;
      }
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
      > & { editorName?: string },
    ): Promise<CanteenTransaction> => {
      const status = computeStatus(
        payload.promised_amount,
        payload.given_amount,
      );

      const initialHistory: HistoryEntry = {
        userId: payload.created_by || "unknown",
        userName: payload.editorName || payload.created_by || "Admin User",
        action: "created",
        timestamp: new Date().toISOString(),
      };

      const baseData = {
        type: payload.type,
        category: payload.category,
        description: payload.description || "",
        date: payload.date,
        promised_amount: payload.promised_amount,
        given_amount: payload.given_amount,
        status: status,
        created_by: payload.created_by || "Admin User",
        fiscal_year: payload.fiscal_year || 2026,
      };

      let row: unknown;
      try {
        // Attempt with history column; fails gracefully if column doesn't exist in Appwrite schema
        row = await tablesDB.createRow({
          databaseId: APPWRITE_DATABASE_ID,
          tableId: CANTEEN_TABLE_ID,
          rowId: ID.unique(),
          data: { ...baseData, history: [JSON.stringify(initialHistory)] },
        });
      } catch (createErr: unknown) {
        const isSchemaErr =
          typeof createErr === "object" &&
          createErr !== null &&
          ((createErr as { code?: number }).code === 400 ||
            (createErr as { type?: string }).type === "row_invalid_structure");
        if (isSchemaErr) {
          // Retry without history — column may not exist in Appwrite yet
          console.warn(
            "history column missing in Appwrite schema — creating row without history",
          );
          row = await tablesDB.createRow({
            databaseId: APPWRITE_DATABASE_ID,
            tableId: CANTEEN_TABLE_ID,
            rowId: ID.unique(),
            data: baseData,
          });
        } else {
          throw createErr;
        }
      }

      return row as unknown as CanteenTransaction;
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
      editorId,
      editorName,
    }: {
      id: string;
      updates: Partial<CanteenTransaction>;
      editorId?: string;
      editorName?: string;
    }): Promise<CanteenTransaction> => {
      const promised = updates.promised_amount ?? 0;
      const given = updates.given_amount ?? 0;
      const status = computeStatus(promised, given);

      // Fetch the current row to get existing history AND the old field values for the diff
      let existingHistory: string[] = [];
      let currentTx: CanteenTransaction | null = null;
      try {
        const current = await tablesDB.getRow({
          databaseId: APPWRITE_DATABASE_ID,
          tableId: CANTEEN_TABLE_ID,
          rowId: id,
        });
        currentTx = current as unknown as CanteenTransaction;
        existingHistory = currentTx.history || [];
      } catch {
        // If fetch fails, start fresh history
        existingHistory = [];
      }

      // Build change diff — only include fields that actually changed
      const changes: Record<string, { from: unknown; to: unknown }> = {};
      for (const [k, v] of Object.entries(updates)) {
        if (k.startsWith("$")) continue;
        const from = currentTx ? (currentTx as unknown as Record<string, unknown>)[k] : undefined;
        // Skip if we couldn't fetch the previous value — can't confirm a real change
        if (from === undefined || from === null) continue;
        // Skip if value is identical (no real change)
        if (String(from) === String(v)) continue;
        changes[k] = { from, to: v };
      }

      // Build and append the new history entry
      const newEntry: HistoryEntry = {
        userId: editorId || editorName || "unknown",
        userName: editorName || "Admin User",
        action: "updated",
        timestamp: new Date().toISOString(),
        changes,
      };
      const updatedHistory = [...existingHistory, JSON.stringify(newEntry)];

      const updateData: Record<string, unknown> = {};
      if (updates.type !== undefined) updateData.type = updates.type;
      if (updates.category !== undefined) updateData.category = updates.category;
      if (updates.description !== undefined) updateData.description = updates.description;
      if (updates.date !== undefined) updateData.date = updates.date;
      if (updates.promised_amount !== undefined)
        updateData.promised_amount = updates.promised_amount;
      if (updates.given_amount !== undefined)
        updateData.given_amount = updates.given_amount;
      if (updates.fiscal_year !== undefined)
        updateData.fiscal_year = updates.fiscal_year;
      updateData.status = status;

      let row: unknown;
      try {
        // Attempt with history column
        const dataWithHistory = { ...updateData, history: updatedHistory };
        row = await tablesDB.updateRow({
          databaseId: APPWRITE_DATABASE_ID,
          tableId: CANTEEN_TABLE_ID,
          rowId: id,
          data: dataWithHistory,
        });
      } catch (updateErr: unknown) {
        const isSchemaErr =
          typeof updateErr === "object" &&
          updateErr !== null &&
          ((updateErr as { code?: number }).code === 400 ||
            (updateErr as { type?: string }).type === "row_invalid_structure");
        if (isSchemaErr) {
          console.warn(
            "history column missing in Appwrite schema — updating row without history",
          );
          row = await tablesDB.updateRow({
            databaseId: APPWRITE_DATABASE_ID,
            tableId: CANTEEN_TABLE_ID,
            rowId: id,
            data: updateData,
          });
        } else {
          throw updateErr;
        }
      }

      return row as unknown as CanteenTransaction;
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
      await tablesDB.deleteRow({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: CANTEEN_TABLE_ID,
        rowId: id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["canteen_transactions"] });
    },
  });
}

/**
 * Returns a sorted (descending) list of fiscal years available for selection.
 * Merges:
 *  1. Years that actually appear in the DB (fiscal_year column of canteen_transactions)
 *  2. A sliding window of ±2 years around the current calendar year
 * This ensures the selector always shows recent years even if the DB is empty,
 * and never hides a year that has real data.
 */
export function useAvailableYears() {
  return useQuery({
    queryKey: ["canteen_available_years"],
    queryFn: async (): Promise<number[]> => {
      const currentYear = new Date().getFullYear();
      // Sliding window: current year + 2 future, 2 past
      const windowYears = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

      if (!APPWRITE_DATABASE_ID || !CANTEEN_TABLE_ID) {
        return windowYears.sort((a, b) => b - a);
      }

      try {
        const res = await tablesDB.listRows({
          databaseId: APPWRITE_DATABASE_ID,
          tableId: CANTEEN_TABLE_ID,
        });
        const docs = (res.rows || []) as unknown as CanteenTransaction[];
        const dbYears = docs
          .map((d) => d.fiscal_year)
          .filter((y): y is number => typeof y === "number" && !isNaN(y));

        const merged = Array.from(new Set([...windowYears, ...dbYears]));
        return merged.sort((a, b) => b - a); // descending — most recent first
      } catch {
        return windowYears.sort((a, b) => b - a);
      }
    },
    staleTime: 5 * 60 * 1000, // 5 min — years don't change often
  });
}

