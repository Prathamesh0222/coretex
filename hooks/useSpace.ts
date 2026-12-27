import axios from "axios";
import { useQuery, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AddToSpaceData,
  CreateSpaceData,
  RemoveFromSpaceData,
  Space,
} from "@/types/space-type";
import { queryClient } from "@/providers/CustomProvider";
import { apiErrorMessage } from "@/hooks/useContent";

const refresh = () => {
  queryClient.invalidateQueries({ queryKey: ["spaces"] });
  queryClient.invalidateQueries({ queryKey: ["items"] });
};

export const useSpaces = (enabled = true) => {
  return useQuery<Space[]>({
    queryKey: ["spaces"],
    enabled,
    queryFn: async () => {
      const response = await axios.get<Space[]>("/api/spaces");
      return [...response.data].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
    },
  });
};

export const useCreateSpace = () => {
  return useMutation({
    mutationFn: async (data: CreateSpaceData) => {
      const response = await axios.post("/api/spaces", {
        name: data.name,
        ...(data.description ? { description: data.description } : {}),
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Space created");
      refresh();
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, "Failed to create space"));
    },
  });
};

export const useAddToSpace = () => {
  return useMutation({
    mutationFn: async ({ spaceId, itemIds }: AddToSpaceData) => {
      const response = await axios.post(`/api/spaces/${spaceId}/items`, {
        itemIds,
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Added to space");
      refresh();
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, "Failed to add to space"));
    },
  });
};

export const useRemoveFromSpace = () => {
  return useMutation({
    mutationFn: async ({ spaceId, itemIds }: RemoveFromSpaceData) => {
      const response = await axios.delete(`/api/spaces/${spaceId}/items`, {
        data: { itemIds },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success("Removed from space");
      refresh();
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, "Failed to remove from space"));
    },
  });
};

export const useDeleteSpace = () => {
  return useMutation({
    mutationFn: async (spaceId: string) => {
      const response = await axios.delete(`/api/spaces/${spaceId}`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Space deleted");
      refresh();
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, "Failed to delete space"));
    },
  });
};
