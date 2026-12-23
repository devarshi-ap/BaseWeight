import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useMe } from "../auth/useMe";
import { apiPost } from "../../api/client";
import { useUpdateUnitPref } from "./useUnitPref";

export default function ProfilePage() {
    const { data } = useMe();
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const updateUnitPref = useUpdateUnitPref();
    const current = data?.unitPref;


    const logout = useMutation({
        mutationFn: () => apiPost("/auth/logout"),
        onSuccess: () => {
            queryClient.removeQueries({queryKey: ["me"]});
            navigate("/login", { replace: true });
        }
    });

    // RequireAuth guarantees a user, but TypeScript can't know that
    if (!data) {
        return null;
    }
    
    return (
        <section>
            <h1>Profile</h1>

            {/* show their info */}
            <dl>
                <dt>Name</dt>
                <dd>{data.name}</dd>
                <dt>Email</dt>
                <dd>{data.email}</dd>
                <dt>Unit-Pref</dt>
                <dd>{data.unitPref}</dd>
            </dl>

            {/* let them log out */}
            <button type="button" onClick={() => logout.mutate()} disabled={logout.isPending}>
                {logout.isPending ? "Logging Out..." : "Log Out"}
            </button>

            {(['imperial', 'metric'] as const).map((option) => (
                <button
                    key={option}
                    type="button"
                    aria-pressed={option === current}          // is this option the current one?
                    disabled={updateUnitPref.isPending}              // disable while the mutation is pending
                    onClick={() => updateUnitPref.mutate(option)}
                >
                    {option}
                </button>
            ))}

            {/* if the mutation failed, show friendly error message */}
            {(logout.isError || updateUnitPref.isError) && <p>Something went wrong. Please try again.</p>}
        </section>
    );
}