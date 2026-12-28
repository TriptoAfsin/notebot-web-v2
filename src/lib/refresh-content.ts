import { fetchStatus } from "@/hooks/networking/content/status";
import { queryClient } from "@/lib/query-client";
import { queryKeys } from "@/lib/query-keys";

/** Refetching these is pointless (a new joke) or rate limited (GitHub). */
const SKIP = new Set<unknown>(["status", "jokes", "github-stars"]);

/**
 * Replaces saved notes, labs and syllabus with the server's current version.
 * Nothing is dropped unless the server answers first, so a failed refresh never
 * costs a student the copies they can still read. False if it didn't answer.
 */
export async function refreshContent(): Promise<boolean> {
  try {
    await queryClient.fetchQuery({
      queryKey: queryKeys.status(),
      queryFn: fetchStatus,
      staleTime: 0,
      retry: false,
    });
  } catch {
    return false;
  }
  await queryClient.refetchQueries({
    type: "active",
    predicate: ({ queryKey }) => !SKIP.has(queryKey[0]),
  });
  queryClient.removeQueries({
    type: "inactive",
    predicate: ({ queryKey }) => !SKIP.has(queryKey[0]),
  });
  return true;
}
