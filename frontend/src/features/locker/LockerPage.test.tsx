import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LockerPage from './LockerPage';

// one small fixture: 1 system, 2 slots (one with an item of quantity 2, one empty)
const lockerFixture = {
    totalItems: 2,
    totalWeightG: 4000,
    systems: [
        {
            id: 1,
            name: 'Pack',
            packingOrder: 1,
            itemCount: 1,
            totalWeightG: 4000,
            slots: [
                {
                    id: 4,
                    name: 'Backpack',
                    core: true,
                    custom: false,
                    items: [
                        {
                            id: '774776b2-9df2-47fd-96a1-27c2704ec763',
                            name: 'Osprey Aether 55L',
                            unitWeightG: 2000,
                            quantity: 2,
                            totalWeightG: 4000,
                        },
                    ],
                },
                {
                    id: 3,
                    name: 'Pack liner',
                    core: false,
                    custom: false,
                    items: [],
                },
            ],
        },
    ],
};

const meFixture = {
    id: '0',
    email: 'example1@example.com',
    name: 'Steve Jobs',
    unitPref: 'metric',
};

function renderPage() {
    // a fresh QueryClient per test, so cached data doesn't leak between tests
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
        <QueryClientProvider client={queryClient}>
            <LockerPage />
        </QueryClientProvider>
    );
}

// answer /api/me and /api/locker separately
function stubApi() {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
        const body = url.includes('/api/locker') ? lockerFixture : meFixture;
        return new Response(JSON.stringify(body), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    }));
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('LockerPage', () => {
    it('shows the header totals', async () => {
        stubApi();
        renderPage();
        // "4 kg" appears in the header and in the Pack row, so expect both
        expect(await screen.findAllByText('4 kg')).toHaveLength(2);
        // item count from the header
        expect(screen.getByText('2')).toBeTruthy();
    });

    it('shows x2 for an item with quantity 2', async () => {
        stubApi();
        renderPage();
        // expand the system first, then look for the quantity marker
        fireEvent.click(await screen.findByRole('button', { name: /Pack/ }));
        expect(screen.getByText('x2')).toBeTruthy();
    });

    it('shows "Empty" for a slot with no items', async () => {
        stubApi();
        renderPage();
        fireEvent.click(await screen.findByRole('button', { name: /Pack/ }));
        expect(screen.getByText('Empty')).toBeTruthy();
    });

    it('opens the add sheet from the Add Gear button', async () => {
        stubApi();
        renderPage();

        fireEvent.click(await screen.findByRole('button', { name: 'Add Gear' }));

        expect(screen.getByRole('dialog', { name: 'Add Gear' })).toBeTruthy();
    });

    it('opens the edit sheet with the item filled in when an item is tapped', async () => {
        stubApi();
        renderPage();

        fireEvent.click(await screen.findByRole('button', { name: /Pack/ }));
        fireEvent.click(screen.getByRole('button', { name: /Osprey Aether 55L/ }));

        expect(screen.getByRole('dialog', { name: 'Edit Gear' })).toBeTruthy();
        expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Osprey Aether 55L');
    });
});