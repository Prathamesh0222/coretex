import axios from "axios";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/providers/CustomProvider";
import { toast } from "sonner";
import {
  CreateItemPayload,
  Item,
  UpdateItemPayload,
} from "@/types/content-type";

export const ITEMS_KEY = ["items"] as const;

export const useContent = () => {
  return useQuery<Item[]>({
    queryKey: ITEMS_KEY,
    queryFn: async () => {
      const response = await axios.get<Item[]>("/api/items");
      return response.data;
    },
  });
};

export const useCreateItem = () => {
  return useMutation({
    mutationFn: async (payload: CreateItemPayload) => {
      const response = await axios.post<Item>("/api/items", payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ITEMS_KEY });
      queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
  });
};

export const useUpdateItem = () => {
  return useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: UpdateItemPayload & { id: string }) => {
      const response = await axios.patch<Item>(`/api/items/${id}`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ITEMS_KEY });
      queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
  });
};

export const removeContent = async (itemId: string) => {
  try {
    await axios.delete(`/api/items/${itemId}`);
    queryClient.invalidateQueries({ queryKey: ITEMS_KEY });
    queryClient.invalidateQueries({ queryKey: ["spaces"] });
    toast.success("Item deleted");
  } catch (error) {
    console.error("Error while deleting item", error);
    toast.error("Failed to delete item");
  }
};

export type LinkPreviewData = {
  title: string | null;
  description: string | null;
  image: string | null;
  siteName: string | null;
};

export const fetchLinkPreview = async (url: string) => {
  const response = await axios.post<LinkPreviewData>("/api/metadata", { url });
  return response.data;
};

export const apiErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const message =
      error.response?.data?.error ?? error.response?.data?.message;
    if (typeof message === "string") return message;
  }
  return fallback;
};
