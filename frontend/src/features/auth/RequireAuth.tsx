// RequireAuth: ~ bouncer. It wraps every private page and reads useMe: still loading? show spinner | UnauthorizedError ? redirect to /login | Got User? Lets them enter and renders app

import { Navigate, Outlet } from "react-router";
import { UnauthorizedError } from "../../api/client";
import { useMe } from "./useMe";


export function RequireAuth() {
  const { isPending, error, isError } = useMe(); // note: isPending=nodatayet vs. isLoading=nodatayet+reqcurrentlyrunning

  if (isPending) {
    return <p>Loading...</p>;
  }

  if (error instanceof UnauthorizedError) { // any unauthorized requests to paths that aren't /login will be redirected to /login (even "/")
    return <Navigate to={"/login"} replace/>;
  }

  if (isError) {
    return <p>Can't reach the server right now.</p>;
  }

  return <Outlet />; // acts as a placeholder inside a parent route component. It renders whichever nested child route matches the current URL
}