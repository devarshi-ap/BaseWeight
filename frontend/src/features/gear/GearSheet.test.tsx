import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import GearSheet from './GearSheet';
import type { GearResponse } from './types';

const lockerFixture = {
    totalItems: 1,
    totalWeightG: 2209,
    systems: [
        {
            id: 1,
            name: 'Pack',
            packingOrder: 1,
            itemCount: 1,
            totalWeightG: 2209,
            slots: [{ id: 1, name: 'Backpack', core: true, custom: false, items: [] }],
        },
    ],
};

const meFixture = {
    id: '0',
    email: 'example1@example.com',
    name: 'Steve Jobs',
    unitPref: 'metric',
};

const gear: GearResponse = {
    id: '3f2a9c1e-5b7d-4e8a-9c2f-1a2b3c4d5e6f',
    slotId: 1,
    name: 'Osprey Aether 55L',
    unitWeightG: 2209,
    totalWeightG: 2209,
    quantity: 1,
    photoUrl: null,
};

function jsonResponse(body: unknown, status = 200) {
    return new Response(status === 204 ? null : JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
}

// The mutation's response is held here, so the test can keep the sheet busy and then finish it.
let resolveMutation: (response: Response) => void = () => {};
let fetchMock: ReturnType<typeof vi.fn>;

function stubFetch() {
    fetchMock = vi.fn((url: string, init?: RequestInit) => {
        if (url.includes('/api/locker')) return Promise.resolve(jsonResponse(lockerFixture));
        if (url.includes('/api/me')) return Promise.resolve(jsonResponse(meFixture));
        if (init?.method === 'PUT' || init?.method === 'DELETE' || init?.method === 'POST') {
            return new Promise<Response>((resolve) => {
                resolveMutation = resolve;
            });
        }
        return Promise.resolve(jsonResponse({}));
    });
    vi.stubGlobal('fetch', fetchMock);
}

function renderSheet(mode: 'add' | 'edit' = 'edit') {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const onClose = vi.fn();
    const { container } = render(
        <QueryClientProvider client={queryClient}>
            <GearSheet mode={mode} gear={mode === 'edit' ? gear : undefined} onClose={onClose} />
        </QueryClientProvider>
    );
    return { onClose, container };
}

// Submit the form, which starts a PUT and leaves the sheet busy
function startSave() {
    fireEvent.submit(document.getElementById('gear-form')!);
}

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

describe('GearSheet footer', () => {
    it('disables Save while a save is pending', async () => {
        stubFetch();
        renderSheet('edit');
        startSave();

        await waitFor(() =>
            expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Saving...' }).disabled).toBe(true)
        );
        resolveMutation(jsonResponse(gear));
    });

    it('does not close on Close sheet, Escape, or backdrop click while saving', async () => {
        stubFetch();
        const { onClose, container } = renderSheet('edit');
        startSave();
        await waitFor(() =>
            expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Saving...' }).disabled).toBe(true)
        );

        expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Close sheet' }).disabled).toBe(true);
        fireEvent.click(screen.getByRole('button', { name: 'Close sheet' }));
        fireEvent.keyDown(document, { key: 'Escape' });
        fireEvent.click(container.querySelector('.fixed.inset-0')!);

        expect(onClose).not.toHaveBeenCalled();
        resolveMutation(jsonResponse(gear));
    });

    it('disables Delete while a save is pending', async () => {
        stubFetch();
        renderSheet('edit');
        startSave();

        await waitFor(() =>
            expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Delete gear' }).disabled).toBe(true)
        );
        resolveMutation(jsonResponse(gear));
    });

    it('first Delete tap only shows the confirm button, with no request sent', () => {
        stubFetch();
        renderSheet('edit');

        fireEvent.click(screen.getByRole('button', { name: 'Delete gear' }));

        expect(screen.getByRole('button', { name: 'Confirm delete' })).toBeTruthy();
        const deleteCalls = fetchMock.mock.calls.filter(([, init]) => init?.method === 'DELETE');
        expect(deleteCalls).toHaveLength(0);
    });

    it('Keep cancels the delete confirmation', () => {
        stubFetch();
        renderSheet('edit');

        fireEvent.click(screen.getByRole('button', { name: 'Delete gear' }));
        fireEvent.click(screen.getByRole('button', { name: 'Keep' }));

        expect(screen.getByRole('button', { name: 'Delete gear' })).toBeTruthy();
        expect(screen.queryByRole('button', { name: 'Confirm delete' })).toBeNull();
    });

    it('second tap sends the delete and closes the sheet on success', async () => {
        stubFetch();
        const { onClose } = renderSheet('edit');

        fireEvent.click(screen.getByRole('button', { name: 'Delete gear' }));
        fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));

        await waitFor(() =>
            expect(fetchMock).toHaveBeenCalledWith(
                `/api/gear/${gear.id}`,
                expect.objectContaining({ method: 'DELETE' })
            )
        );

        resolveMutation(jsonResponse(undefined, 204));
        await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    });
});