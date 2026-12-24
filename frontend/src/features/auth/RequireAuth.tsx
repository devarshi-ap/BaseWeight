// RequireAuth: ~ bouncer. It wraps every private page and reads useMe: still loading? show spinner | UnauthorizedError ? redirect to /login | Got User? Lets them enter and renders app

import { Navigate, Outlet } from "react-router";
import { UnauthorizedError } from "../../api/client";
import { useMe } from "./useMe";
import { Leaf } from "lucide-react";


export function RequireAuth() {
    const { isPending, error, isError } = useMe(); // note: isPending=nodatayet vs. isLoading=nodatayet+reqcurrentlyrunning

    // LOADING VIEW
    if (isPending) {
        <div className="min-h-screen bg-nook-cream flex flex-col items-center justify-center gap-3 p-6">
            <div className="w-12 h-12 rounded-2xl bg-nook-leaf text-nook-card flex items-center justify-center shadow-sm">
                <Leaf className="w-6 h-6" fill="currentColor" aria-hidden="true" />
            </div>
            <p className="font-display text-[16px] font-semibold text-nook-muted">
                Loading locker...
            </p>
        </div>
    }

    // any unauthorized requests to paths that aren't /login will be redirected to /login (even "/")
    if (error instanceof UnauthorizedError) {
        return <Navigate to={"/login"} replace />;
    }

    // ERROR VIEW
    if (isError) {
        return (
            <div className="min-h-screen bg-nook-cream flex items-center justify-center p-6">
                <div className="w-full max-w-sm rounded-3xl bg-nook-card border-2 border-nook-border p-6 text-center flex flex-col gap-2">
                    <h1 className="font-display text-[20px] font-bold text-nook-ink">
                        Can&apos;t reach the server
                    </h1>
                    <p className="text-[14px] font-semibold text-nook-muted">
                        Please check your connection and try again shortly.
                    </p>
                </div>
            </div>
        );
    }

    // acts as a placeholder inside a parent route component. It renders whichever nested child route matches the current URL
    return <Outlet />;
}