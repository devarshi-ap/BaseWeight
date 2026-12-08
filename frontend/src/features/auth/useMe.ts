// > useMe: custom React hook that fetches, caches, and shares the currently logged-in user's profile data across your application (~ @tankstack/react-query acts a cache)

import { useQuery } from "@tanstack/react-query";
import { apiGet, UnauthorizedError } from "../../api/client";

// Shape of GET /api/me (matching backend's MeResponse record)
export type Me = {
    id: string;
    email: string;
    name: string;
    unitPref: 'imperial' | 'metric'; // same as enum
};

// Asks API who's logged in; result is cached under ['me'] and shared by every component that calls useMe(). 401 === "not logged in", so it isn't retried.
export function useMe() {
    return useQuery({
        // Cache key: an array uniquely identifying this query
        queryKey: ['me'],
        // Query function: passes the AbortSignal and types the response
        queryFn: ({ signal }) => apiGet<Me>('/me', signal),
        // Retry logic: bail out immediately on 401/Unauthorized, otherwise retry twice
        retry: (failureCount, error) => {
            return (error instanceof UnauthorizedError) ? false : failureCount < 2;
        },
        // 5 mins before refecthing in the background
        staleTime: 5 * 60 * 1000,
    });
}