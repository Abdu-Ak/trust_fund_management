"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  tablesDB,
  APPWRITE_DATABASE_ID,
  ADMINS_TABLE_ID,
} from "@/lib/appwrite";
import { ID } from "appwrite";

export interface AdminUser {
  id: string;
  $id?: string;
  name: string;
  email: string;
  role: "superadmin" | "admin";
  status: "active" | "inactive";
  phoneNumber?: string;
  createdAt?: string;
}

export function useAdmins() {
  return useQuery({
    queryKey: ["admins_list"],
    queryFn: async (): Promise<AdminUser[]> => {
      if (!APPWRITE_DATABASE_ID || !ADMINS_TABLE_ID) {
        return [];
      }

      try {
        const response = await tablesDB.listRows({
          databaseId: APPWRITE_DATABASE_ID,
          tableId: ADMINS_TABLE_ID,
        });

        if (!response.rows) return [];

        return response.rows.map((row) => {
          const data = row as unknown as {
            name?: string;
            email?: string;
            role?: string;
            status?: string;
            phoneNumber?: string;
          };

          return {
            id: row.$id,
            $id: row.$id,
            name: data.name || "",
            email: data.email || "",
            role: (data.role as "superadmin" | "admin") || "admin",
            status: (data.status as "active" | "inactive") || "active",
            phoneNumber: data.phoneNumber || undefined,
            createdAt: row.$createdAt,
          };
        });
      } catch (error) {
        console.error("Failed to fetch admins:", error);
        return [];
      }
    },
  });
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      name: string;
      email: string;
      phoneNumber?: string;
    }): Promise<AdminUser> => {
      const data: Record<string, string> = {
        name: payload.name,
        email: payload.email,
        role: "admin",
        status: "active",
      };

      if (payload.phoneNumber) {
        data.phoneNumber = payload.phoneNumber;
      }

      const row = await tablesDB.createRow({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: ADMINS_TABLE_ID,
        rowId: ID.unique(),
        data,
      });

      const rowData = row as unknown as {
        name?: string;
        email?: string;
        role?: "superadmin" | "admin";
        status?: "active" | "inactive";
        phoneNumber?: string;
      };

      return {
        id: row.$id,
        $id: row.$id,
        name: rowData.name || payload.name,
        email: rowData.email || payload.email,
        role: rowData.role || "admin",
        status: rowData.status || "active",
        phoneNumber: rowData.phoneNumber || payload.phoneNumber,
        createdAt: row.$createdAt,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins_list"] });
    },
  });
}

export function useUpdateAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Omit<AdminUser, "id" | "role">>;
    }): Promise<AdminUser> => {
      const row = await tablesDB.updateRow({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: ADMINS_TABLE_ID,
        rowId: id,
        data: updates as Record<string, unknown>,
      });

      const rowData = row as unknown as {
        name?: string;
        email?: string;
        role?: "superadmin" | "admin";
        status?: "active" | "inactive";
        phoneNumber?: string;
      };

      return {
        id: row.$id,
        $id: row.$id,
        name: rowData.name || "",
        email: rowData.email || "",
        role: rowData.role || "admin",
        status: rowData.status || "active",
        phoneNumber: rowData.phoneNumber || undefined,
        createdAt: row.$createdAt,
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins_list"] });
    },
  });
}

export function useDeleteAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      await tablesDB.deleteRow({
        databaseId: APPWRITE_DATABASE_ID,
        tableId: ADMINS_TABLE_ID,
        rowId: id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admins_list"] });
    },
  });
}
