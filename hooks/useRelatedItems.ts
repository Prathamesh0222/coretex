import axios from "axios";
import { useQuery } from "@tanstack/react-query";

type RelatedMatch = { id: string; similarity: number };

export function useRelatedItems(itemId: string) {
  return useQuery({
    queryKey: ["related", itemId],
    queryFn: async ({ signal }) => {
      const { data } = await axios.get<RelatedMatch[]>(
        `/api/items/${itemId}/related`,
        { signal },
      );
      return data;
    },
    staleTime: 5 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
