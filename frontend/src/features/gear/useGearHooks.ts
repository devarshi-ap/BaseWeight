// *useMutation -- for changing data on the server. (POST, PUT, DELETE)
// note: useQuery -- for reading and caching server data. (GET) ~= useLocker

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPost, apiPut, apiDelete } from "../../api/client";
import type { GearInput, GearResponse } from "./types";

// refresh the Locker after any change, so the page shows the new totals
function useInvalidateLocker() {
    const queryClient = useQueryClient();
    return () => queryClient.invalidateQueries({ queryKey: ['locker'] });
}

export function useCreateGear() {
    // Manages POST mutation (mutate, isPending, error)
    const invalidate = useInvalidateLocker();
    return useMutation({
        // which function sends the request, and which path
        mutationFn: (input: GearInput) => apiPost<GearResponse>('/gear', input),
        onSuccess: invalidate,
    });

}

export function useUpdateGear() {
    // Manages PUT /api/gear/:id mutation
    const invalidate = useInvalidateLocker();
    return useMutation({
        mutationFn: ({ id, input }: { id: string; input: GearInput }) => apiPut<GearResponse>(`/gear/${id}`, input),
        onSuccess: invalidate,
    })
}

export function useDeleteGear() {
    // Manages DELETE /api/gear/:id mutation
    const invalidate = useInvalidateLocker();
    return useMutation({
        mutationFn: (id: string) => apiDelete(`/gear/${id}`),
        onSuccess: invalidate,
    })
}
