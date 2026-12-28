import { PHYSICS_1_SNAPSHOT, REQUEST_SNAPSHOT } from "@/constants/about";
import { APP_CONFIG } from "@/constants/app-config";
import { getJson } from "@/lib/api-client";
import { queryKeys, STALE_TIME } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";

type Summary = {
  kpi?: { totalAppPlatformCount?: number; totalBotPlatformCount?: number };
};
type TopNotes = {
  topNoteSubjects?: Array<{ sub_name?: string; count?: number }>;
};

/* A total can only grow. A lower or missing figure means the analytics API is
 * mid-restart, so throw and keep the number already on screen. */
function atLeast(value: number | undefined, floor: number) {
  if (typeof value !== "number" || value < floor) {
    throw new Error("Unexpected analytics total");
  }
  return value;
}

export const fetchRequestTotals = async () => {
  const { kpi } = await getJson<Summary>(
    `${APP_CONFIG.analyticsApi}/daily_report/summary`,
    "loading the request total"
  );
  // The AI figure is left out: it does not match its own daily rows.
  return {
    app: atLeast(kpi?.totalAppPlatformCount, REQUEST_SNAPSHOT.app),
    bot: atLeast(kpi?.totalBotPlatformCount, REQUEST_SNAPSHOT.bot),
  };
};

/** Requests answered since June 2024. Polls only while `watching`. */
export const useRequestTotals = (watching: boolean) =>
  useQuery({
    queryKey: queryKeys.requestTotals(),
    queryFn: fetchRequestTotals,
    staleTime: STALE_TIME.totals,
    refetchInterval: watching ? STALE_TIME.totals : false,
    refetchOnMount: true,
    retry: 1,
    throwOnError: false,
  });

export const usePhysicsOpens = () =>
  useQuery({
    queryKey: queryKeys.topNoteSubjects(),
    queryFn: async () => {
      const { topNoteSubjects } = await getJson<TopNotes>(
        `${APP_CONFIG.analyticsApi}/notes/top`,
        "loading the top subjects"
      );
      return atLeast(
        topNoteSubjects?.find(s => s.sub_name === "phy1")?.count,
        PHYSICS_1_SNAPSHOT
      );
    },
    staleTime: STALE_TIME.content,
    retry: 1,
    throwOnError: false,
  });
