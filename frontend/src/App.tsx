
import { Navigate, Route, Routes } from "react-router";
import { RequireAuth } from "./features/auth/RequireAuth";

import LoginPage from "./features/auth/LoginPage";
import AppLayout from "./features/layout/AppLayout";
import LockerPage from "./features/locker/LockerPage";
import ProfilePage from "./features/profile/ProfilePage";

function App() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            
            {/* all other pages are guarded by RequireAuth (bouncer) */}
            <Route element={<RequireAuth />}>
                {/* those other pages are nested in the AppLayout component */}
                <Route element={<AppLayout />}>
                    <Route index element={<LockerPage />} />
                    <Route path="profile" element={<ProfilePage />} />
                </Route>
            </Route>
            
            {/* Catch-all route to avoid rendering blank */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App
