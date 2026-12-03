import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/hooks";

// Pages that need a login send visitors to /login and back again afterwards.
export function RequireAuth({ children }) {
  const { token } = useAuth();
  const location = useLocation();

  if (!token) {
    const back = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${back}`} replace />;
  }
  return children;
}

// Register and login make no sense once you're signed in. Only someone who
// arrives already logged in is sent on: logging in *on* this page must not
// trigger it, or it would race the page's own redirect (to /intro, or back
// to where the user came from).
export function GuestOnly({ children }) {
  const { token } = useAuth();
  const [loggedInOnArrival] = useState(Boolean(token));
  return loggedInOnArrival ? <Navigate to="/matches" replace /> : children;
}
