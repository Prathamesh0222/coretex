import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { ItemType } from "@/types/content-type";

const MIN_QUERY_LENGTH = 3;
const MAX_QUERY_LENGTH = 200;

type SearchMatch = { id: string; similarity: number };

export function useSearch({
  query,
  types,
  spaceId,
}: {
  query: string;
  types?: ItemType[];
  spaceId: string | null;
}) {
  const text = query.trim().slice(0, MAX_QUERY_LENGTH);
  const debounced = useDebouncedValue(text);
  const enabled = text.length >= MIN_QUERY_LENGTH;
  // Still typing: anything we have belongs to the previous text.
  const settled = debounced === text;

  const search = useQuery({
    queryKey: ["search", debounced, types, spaceId],
    queryFn: async ({ signal }) => {
      const { data } = await axios.post<SearchMatch[]>(
        "/api/search",
        { query: debounced, types, ...(spaceId ? { spaceId } : {}) },
        { signal },
      );
      return data;
    },
    enabled: enabled && settled,
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  return {
    matches: enabled && settled ? (search.data ?? []) : [],
    isSearching: enabled && (!settled || search.isFetching),
    isError: enabled && settled && search.isError,
  };
}
