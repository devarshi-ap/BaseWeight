// Test: User not logged in (401) -> try to open a private page (/profile) -> Guard should send the user to /login 

import { render, screen } from '@testing-library/react';
import { afterEach, describe, it, vi } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RequireAuth } from './RequireAuth';
import LoginPage from './LoginPage';


describe('RequireAuth', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('redirects to the login page when the user is not signed in', async () => {
        // 1. Mock fetch to resolve with a 401 status (not logged in)
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(null, { status: 401 })
        );

        // 2. Render inside MemoryRouter (react-router component that stores nav history[]) with both the starting private /profile route and public /login route.
        const queryClient = new QueryClient({
            defaultOptions: { queries: {retry:false}, mutations: {retry:false} },
        });
        
        render(
            <QueryClientProvider client={queryClient}>
                <MemoryRouter initialEntries={["/profile"]}>
                    <Routes>
                        <Route element={<RequireAuth />}>
                            <Route path="/profile" element={<p>Profile Page</p>} />
                        </Route>
                        <Route path='/login' element={<LoginPage />} />
                    </Routes>
                </MemoryRouter>
            </QueryClientProvider>
        );

        // 3. Assert that the login route's content appears asynchronously
        await screen.findByText("Continue with Google");
    });
});