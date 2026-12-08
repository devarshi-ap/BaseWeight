import { render, screen } from '@testing-library/react';
import { afterEach, describe, it, vi } from 'vitest';
import { HealthPage } from './HealthPage';

describe('HealthPage', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('shows a friendly error when the API fails', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
            new Response(null, { status: 500 }),
        ));

        render(<HealthPage />);

        await screen.findByText("Error: Can't reach the server right now");
    });

    it('shows status and system count when the API is healthy', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
            new Response(JSON.stringify({ status: "ok", systems: 0 }), { status: 200 }),
        ));

        render(<HealthPage />);

        await screen.findByText("Status: ok · Systems: 0");
    });
});