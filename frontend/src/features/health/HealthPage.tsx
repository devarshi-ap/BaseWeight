import { useEffect, useState } from 'react';
import { apiGet } from "../../api/client";

type HealthResponse = {
    status: string;
    systems: number;
};

type HealthState =
    | { kind: 'loading' }
    | { kind: 'success'; data: HealthResponse }
    | { kind: 'error'; message: string };

export function HealthPage() {
    const [state, setState] = useState<HealthState>({ kind: 'loading' });

    useEffect(() => {
        // AbortController used to cancel pending network requests and clean up event listeners (prevents race conditions)
        const controller = new AbortController();

        apiGet<HealthResponse>('/health', controller.signal)
            .then((data) => setState({ kind: 'success', data }))
            .catch((error) => {
                if (error.name === 'AbortError') return;
                console.error(error);
                setState({ kind: 'error', message: "Can't reach the server right now" });
            });

        // cleanup runs on unmount, or before the effect runs again
        return () => controller.abort();
    }, []);

    return (
        <div className="min-h-screen bg-nook-cream flex items-center justify-center p-6">
            <div className="w-full max-w-sm rounded-3xl bg-nook-card border-2 border-nook-border p-5 text-center">
                {state.kind === 'loading' && (
                    <p className="text-sm font-semibold text-nook-muted">Checking status...</p>
                )}
                {state.kind === 'error' && (
                    <p className="text-sm font-semibold text-light-on-error-container">{state.message}</p>
                )}
                {state.kind === 'success' && (
                    <p className="font-mono text-sm font-semibold text-nook-ink tabular-nums">
                        Status: {state.data.status} · Systems: {state.data.systems}
                    </p>
                )}
            </div>
        </div>
    );
}