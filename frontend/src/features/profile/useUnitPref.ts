import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPatch } from "../../api/client";
import type { Me } from "../auth/useMe";

export function useUpdateUnitPref() {
    const queryClient = useQueryClient();
    return useMutation({
        // send the new preference to PATCH /api/me
        mutationFn: (unitPref: Me['unitPref']) => apiPatch<Me>('/me', { unitPref: unitPref }),
        onSuccess: (updated) => {
            // write the server's answer into the same Tanstack cache entry useMe reads ('me')
            queryClient.setQueryData<Me>(['me'], updated);
        },
    });
}