import { useMe } from "./useMe";
import { Navigate } from "react-router";
import { Backpack, Leaf } from "lucide-react";

// Public sign-in page. Sends already-logged-in users straight to the app.
export default function LoginPage() {
    const { isPending, data } = useMe();
    
    // don't show login btn until fully loaded in
    if (isPending) {
        return (
        <div className="min-h-screen bg-nook-cream flex items-center justify-center">
            <div className="w-12 h-12 rounded-2xl bg-nook-leaf text-nook-card flex items-center justify-center">
            <Leaf className="w-6 h-6" fill="currentColor" aria-hidden="true" />
            </div>
        </div>
        );
    }

    // if user came back, send to /profile
    if (data) {
        return <Navigate to={"/"} replace/>
    }

    return (
        <main className="min-h-screen bg-nook-cream flex items-center justify-center p-5">
            <div className="w-full max-w-sm rounded-3xl bg-nook-card border-2 border-nook-border p-7 flex flex-col items-center text-center gap-6">
                <div className="flex flex-col items-center gap-3">
                    {/* TOP LEFT LOGO */}
                    <div className="w-14 h-14 rounded-2xl bg-nook-leaf text-nook-card flex items-center justify-center shadow-sm">
                        <Leaf className="w-7 h-7" fill="currentColor" strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    {/* APP NAME + ELEVATOR PITCH */}
                    <div className="flex flex-col gap-1">
                        <h1 className="font-display text-[30px] leading-tight font-bold text-nook-ink">
                            BaseWeight
                        </h1>
                        <p className="text-[14px] font-semibold text-nook-muted max-w-[260px]">
                            Track every ounce across your camp systems before hitting the trail.
                        </p>
                    </div>
                </div>

                {/* LOGIN / SIGN IN with Google */}
                <div className="w-full border-t-2 border-dashed border-nook-border pt-5 flex flex-col gap-3">
                    {/* LINK */}
                    <a href="/oauth2/authorization/google" className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full bg-nook-leaf text-nook-card font-display text-[15px] font-semibold transition-all duration-150 hover:opacity-95 active:scale-[0.99] min-h-[48px]">
                        <Backpack className="w-[18px] h-[18px]" aria-hidden="true" />
                        <span>Continue with Google</span>
                    </a>
                    {/* LINK-MESSAGE */}
                    <p className="text-[12px] font-semibold text-nook-muted">
                        Sign in to view your saved gear locker and weight totals.
                    </p>
                </div>
            </div>
        </main>
    );
}