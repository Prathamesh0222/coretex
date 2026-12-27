import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryClient } from "@/providers/CustomProvider";
import { apiErrorMessage } from "@/hooks/useContent";

const refresh = () => queryClient.invalidateQueries({ queryKey: ["items"] });

export const useCreateGroup = () =>
  useMutation({
    mutationFn: async (data: { name: string; itemIds: string[] }) => {
      const response = await axios.post<{ id: string; name: string }>(
        "/api/groups",
        data
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Folder created");
      refresh();
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, "Failed to create folder"));
    },
  });

export const useUpdateGroup = () =>
  useMutation({
    mutationFn: async ({
      id,
      ...data
    }: {
      id: string;
      name?: string;
      addItemIds?: string[];
      removeItemIds?: string[];
    }) => {
      const response = await axios.patch(`/api/groups/${id}`, data);
      return response.data;
    },
    onSuccess: refresh,
    onError: (error) => {
      toast.error(apiErrorMessage(error, "Failed to update folder"));
    },
  });

export const useDeleteGroup = () =>
  useMutation({
    mutationFn: async (id: string) => {
      const response = await axios.delete(`/api/groups/${id}`);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Folder ungrouped");
      refresh();
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, "Failed to ungroup"));
    },
  });
