import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { useMe } from "../auth/useMe";
import { apiPost } from "../../api/client";
import { useUpdateUnitPref } from "./useUnitPref";
import { LogOut, User } from "lucide-react";


// Orenthal James -> OJ
function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function ProfilePage() {
    const { data } = useMe();
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const updateUnitPref = useUpdateUnitPref();
    const current = data?.unitPref ?? 'imperial';


    const logout = useMutation({
        mutationFn: () => apiPost("/auth/logout"),
        onSuccess: () => {
            // flush Tanstack query cache keys
            queryClient.removeQueries({queryKey: ["me"]});
            queryClient.removeQueries({ queryKey: ['locker'] });
            navigate("/login", { replace: true });
        }
    });

    // RequireAuth guarantees a user, but TypeScript can't know that
    if (!data) {
        return null;
    }
    
    return (
        <div className="w-full max-w-lg mx-auto flex flex-col min-h-[calc(100vh-112px)]">
            {/* AnimalCrossing-inspired Header */}
            <header className="px-5 pt-6 pb-5">
                {/* Profile_Logo + Profile (Top Left) */}
                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-nook-leaf text-nook-card flex items-center justify-center shadow-sm shrink-0">
                        <User className="w-5 h-5" fill="currentColor" strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    <h1 className="font-display text-[26px] md:text-[30px] leading-tight font-bold text-nook-ink">
                        Profile
                    </h1>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1 px-5 pb-6 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-4">
                    {/* Identity card: name & email */}
                    <section className="rounded-3xl bg-nook-card border-2 border-nook-border p-4 flex items-center gap-3.5">
                        {/* INITIALS + NAME + EMAIL */}
                        <div className="w-12 h-12 rounded-full bg-nook-leaf text-nook-card flex items-center justify-center shrink-0">
                            <span className="font-display text-[17px] font-semibold">
                                {getInitials(data.name)}
                            </span>
                        </div>
                        <div className="flex flex-col min-w-0">
                            <h2 className="font-display text-[17px] font-semibold text-nook-ink truncate">
                                {data.name}
                            </h2>
                            <p className="text-[14px] font-semibold text-nook-muted truncate">
                                {data.email}
                            </p>
                        </div>
                    </section>

                    {/* Units toggle (another) */}
                    <section className="rounded-3xl bg-nook-card border-2 border-nook-border p-4 flex flex-col gap-3">
                        {/* LIKKLE MESSAGE */}
                        <div className="flex flex-col gap-1">
                            <h3 className="font-display text-[17px] font-semibold text-nook-ink">
                                Weight units
                            </h3>
                            <p className="text-[13px] font-semibold text-nook-muted">
                                All gear weights and totals in your locker display in this unit.
                            </p>
                        </div>

                        {/* TOGGLE BUTTONS */}
                        <div role="group" aria-label="Weight units" className="grid grid-cols-2 rounded-full bg-nook-sand p-1 border-2 border-nook-border gap-1">
                            {/* -> IMPERIAL */}
                            <button
                                id="unit-imperial"
                                type="button"
                                aria-pressed={current === 'imperial'}
                                disabled={updateUnitPref.isPending}
                                onClick={() => updateUnitPref.mutate('imperial')}
                                className={`py-2.5 px-3 rounded-full font-display text-[14px] font-semibold transition-colors duration-150 whitespace-nowrap min-h-[42px] ${
                                current === 'imperial'
                                    ? 'bg-nook-leaf text-nook-card'
                                    : 'text-nook-muted hover:text-nook-ink'
                                }`}
                            >
                                Imperial (lb/oz)
                            </button>

                            {/* -> METRIC */}
                            <button
                                id="unit-metric"
                                type="button"
                                aria-pressed={current === 'metric'}
                                disabled={updateUnitPref.isPending}
                                onClick={() => updateUnitPref.mutate('metric')}
                                className={`py-2.5 px-3 rounded-full font-display text-[14px] font-semibold transition-colors duration-150 whitespace-nowrap min-h-[42px] ${
                                current === 'metric'
                                    ? 'bg-nook-leaf text-nook-card'
                                    : 'text-nook-muted hover:text-nook-ink'
                                }`}
                            >
                                Metric (g/kg)
                            </button>
                        </div>
                    </section>

                    {(logout.isError || updateUnitPref.isError) && (
                        <p className="text-[13px] font-semibold text-light-on-error-container bg-light-error-container rounded-2xl px-4 py-3">
                            Something went wrong. Please try again.
                        </p>
                    )}
                </div>

                {/* red Logout btn (bottom) */}
                <div className="pt-4">
                    <button
                        type="button"
                        onClick={() => logout.mutate()}
                        disabled={logout.isPending}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full bg-light-error-container border-2 border-light-error-container text-light-on-error-container font-display text-[15px] font-semibold transition-opacity duration-150 hover:opacity-90 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-error disabled:opacity-60 min-h-[48px]"
                    >
                        <LogOut className="w-[18px] h-[18px]" strokeWidth={2.3} aria-hidden="true" />
                        <span>{logout.isPending ? 'Logging out...' : 'Log out'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}