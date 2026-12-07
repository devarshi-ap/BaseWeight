// Test: check that the login button really points at Spring's Google sign-in URL

import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LoginPage from './LoginPage';


describe('LoginPage', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('links to Google sign-in', async () => {
        // 1. Mock fetch to resolve with a 401 status (not logged in)
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(null, { status: 401 })
        );

        // 2. Render inside MemoryRouter
        const queryClient = new QueryClient({
            defaultOptions: { queries: {retry:false}, mutations: {retry:false} },
        });
        
        render(
            <QueryClientProvider client={queryClient}>
                <MemoryRouter initialEntries={["/login"]}>
                    <LoginPage />
                </MemoryRouter>
            </QueryClientProvider>
        );

        // 3. Assert that the Google sign-in page's content appears asynchronously
        const link = await screen.findByRole("link", { name: /Continue with Google/i });
        expect(link.getAttribute('href')).toBe('/oauth2/authorization/google');
    });
});