import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import ProfilePage from './ProfilePage';

const meFixture = {
    id: '3f2a9c1e-5b7d-4e8a-9c2f-1a2b3c4d5e6f',
    email: 'example1@example.com',
    name: 'Steve Jobs',
    unitPref: 'metric',
};

function jsonResponse(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

// The PATCH response is held here, so a test can keep the save pending and then finish it.
let resolvePatch: (response: Response) => void = () => {};

function stubFetch(patchResponse?: Response) {
    vi.stubGlobal('fetch', vi.fn((_url: string, init?: RequestInit) => {
        if (init?.method === 'PATCH') {
            if (patchResponse) return Promise.resolve(patchResponse);
            return new Promise<Response>((resolve) => {
                resolvePatch = resolve;
            });
        }
        return Promise.resolve(jsonResponse(meFixture));
    }));
}

function renderPage() {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    return render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <ProfilePage />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('ProfilePage unit toggle', () => {
    it('marks the new option as selected after a successful save', async () => {
        stubFetch(jsonResponse({ ...meFixture, unitPref: 'imperial' }));
        renderPage();

        const metric = await screen.findByRole('button', { name: 'metric' });
        const imperial = screen.getByRole('button', { name: 'imperial' });
        expect(metric.getAttribute('aria-pressed')).toBe('true');

        fireEvent.click(imperial);

        await waitFor(() => expect(imperial.getAttribute('aria-pressed')).toBe('true'));
        expect(metric.getAttribute('aria-pressed')).toBe('false');
    });

    it('disables both options while the save is pending', async () => {
        stubFetch();
        renderPage();

        fireEvent.click(await screen.findByRole('button', { name: 'imperial' }));

        await waitFor(() => {
            expect((screen.getByRole('button', { name: 'imperial' }) as HTMLButtonElement).disabled).toBe(true);
            expect((screen.getByRole('button', { name: 'metric' }) as HTMLButtonElement).disabled).toBe(true);
        });

        resolvePatch(jsonResponse({ ...meFixture, unitPref: 'imperial' }));
    });
});