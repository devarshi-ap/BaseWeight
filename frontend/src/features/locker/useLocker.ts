// > useLocker: custom data hook that fetches and caches the locker data from /api/locker and hand it to any component that needs it, with loading and error states handled.
import { useQuery } from "@tanstack/react-query";
import { apiGet, UnauthorizedError } from "../../api/client";
import type { LockerResponse } from "./types";

export function useLocker() {
    return useQuery({
        // Cache key: TanStack Query keeps the result under this array-key, so navigating away and back doesn't refetch every time
        queryKey: ['locker'],
        // Query Function: passes the AbortSignal and types the response
        queryFn: ({ signal }) => apiGet<LockerResponse>('/locker', signal),
        // Retry logic: bail out immediately on 401/Unauthorized, otherwise retry twice
        retry: (failureCount, error) => {
            return (error instanceof UnauthorizedError) ? false : failureCount < 2;
        },
        // 5 mins before refetching in the background
        staleTime: 5 * 60 * 1000,
    })
}

