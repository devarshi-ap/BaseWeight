// A page area showing the current tab (Outlet), plus a bottom tab bar with Locker and Profile (look up React Router's NavLink, which knows which tab is active).

import { NavLink, Outlet } from "react-router";
import { Backpack, User } from 'lucide-react';

export default function AppLayout() {    
    return (
        <div className="min-h-screen w-full bg-nook-cream flex flex-col">   {/* full-height column on the cream background */}
            <main className="flex-1 w-full max-w-[440px] md:max-w-4xl mx-auto pb-28">   {/* centred column, with bottom padding so content clears the nav */}
                {/* renders the matched child route */}
                <Outlet /> 
            </main>

            {/* floating pill nav: fixed to bottom, centred, 2 equal columns */}
            <nav aria-label="App Navigation" className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[358px] z-20 bg-nook-card/95 backdrop-blur-sm border-2 border-nook-border rounded-full px-2.5 py-2 grid grid-cols-2 gap-2 shadow-sm">
                
                {/* 1. Locker tab: Backpack icon and filled when active */}
                <NavLink to="/" end className={({ isActive }) => `flex items-center justify-center gap-2 py-2.5 px-4 rounded-full font-display text-[14px] font-semibold transition-colors duration-150 whitespace-nowrap min-h-[44px] 
                    ${isActive
                        ? 'bg-nook-leaf text-nook-card'
                        : 'text-nook-muted hover:text-nook-ink'     // active vs inactive colours
                    }`
                }>
                    {({ isActive }) => (
                        <>
                            <Backpack
                                className="w-[19px] h-[19px]"
                                strokeWidth={isActive ? 2.4 : 2.1}
                                aria-hidden="true"
                            />
                            <span>Locker</span>
                        </>
                    )}
                </NavLink>

                {/* 2. Profile tab: same pattern, with User and fill when active */}
                <NavLink to="/profile" className={({ isActive }) => `flex items-center justify-center gap-2 py-2.5 px-4 rounded-full font-display text-[14px] font-semibold transition-colors duration-150 whitespace-nowrap min-h-[44px] 
                    ${isActive 
                        ? 'bg-nook-leaf text-nook-card' 
                        : 'text-nook-muted hover:text-nook-ink'
                    }`
                }>
                    {({ isActive }) => (
                        <>
                            <User className="w-[19px] h-[19px]" fill={isActive ? 'currentColor' : 'none'} strokeWidth={2.1} aria-hidden="true" />
                            <span>Profile</span>
                        </>
                    )}
                </NavLink>
            </nav>
        </div>
    );
}