import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, within, cleanup } from '@testing-library/react';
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
    cleanup();
    vi.unstubAllGlobals();
});

describe('LockerPage', () => {
    it('shows the header totals', async () => {
        stubApi();
        renderPage();
        // wait for the data, then check each header box on its own
        await screen.findAllByText('4 kg');

        const totalItems = screen.getByText('Total items').parentElement!;
        expect(within(totalItems).getByText('2')).toBeTruthy();

        const totalWeight = screen.getByText('Total weight').parentElement!;
        expect(within(totalWeight).getByText('4 kg')).toBeTruthy();
    });

    it('shows ×2 for an item with quantity 2', async () => {
        stubApi();
        renderPage();
        // Pack is open by default, so the item is already visible
        await screen.findByRole('button', { name: /^Pack/ });
        expect(screen.getByText('×2')).toBeTruthy();
    });

    it('shows "Empty" for a slot with no items', async () => {
        stubApi();
        renderPage();
        await screen.findByRole('button', { name: /^Pack/ });
        expect(screen.getByText('Empty')).toBeTruthy();
    });

    it('opens the add sheet from the Add gear button', async () => {
        stubApi();
        renderPage();

        fireEvent.click(await screen.findByRole('button', { name: 'Add gear' }));

        expect(screen.getByRole('dialog', { name: 'Add gear' })).toBeTruthy();
    });

    it('opens the edit sheet with the item filled in when an item is tapped', async () => {
        stubApi();
        renderPage();

        fireEvent.click(await screen.findByRole('button', { name: /Osprey Aether 55L/ }));

        expect(screen.getByRole('dialog', { name: 'Edit gear' })).toBeTruthy();
        expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('Osprey Aether 55L');
    });
});