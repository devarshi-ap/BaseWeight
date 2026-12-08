import { useMe } from "./useMe";
import { Navigate } from "react-router";

// Public sign-in page. Sends already-logged-in users straight to the app.
export default function LoginPage() {
    const { isPending, data } = useMe();
    
    // don't show login btn until fully loaded in
    if (isPending) { return null; };

    // if user came back, send to /profile
    if (data) {
        return <Navigate to={"/"} replace/>
    }

    return (
        <main>
            <h1>BaseWeight</h1>
            <p>{"$>"} Gear coordination tool for group backpacking trip.</p>
            <a href="/oauth2/authorization/google">Continue with Google</a>
        </main>
    );
}