// A page area showing the current tab (Outlet), plus a bottom tab bar with Locker and Profile (look up React Router's NavLink, which knows which tab is active).

import { NavLink, Outlet } from "react-router";

export default function AppLayout() {    
    return (
        <div>
            <main>
                {/* renders the matched child route */}
                <Outlet /> 
            </main>

            <nav aria-label="App Navigation">
                <NavLink to="/" end>Locker</NavLink>
                <NavLink to="/profile">Profile</NavLink>
            </nav>
        </div>
    );
}