import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { RequireAuth, GuestOnly } from "./components/RouteGuards";
import SystemNotifications from "./components/SystemNotifications";

const Register = lazy(() => import("./pages/Register"));
const Login = lazy(() => import("./pages/Login"));
const MatchIntro = lazy(() => import("./pages/MatchIntro"));
const Matches = lazy(() => import("./pages/Matches"));
const RequestPage = lazy(() => import("./pages/RequestPage"));
const Chat = lazy(() => import("./pages/Chat"));

function App() {
  return (
    <BrowserRouter>
      <SystemNotifications />
      <Suspense fallback={<div className="page-loading">Loading…</div>}>
        <Routes>
          <Route path="/" element={<GuestOnly><Register /></GuestOnly>} />
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/intro" element={<RequireAuth><MatchIntro /></RequireAuth>} />
          <Route path="/matches" element={<RequireAuth><Matches /></RequireAuth>} />
          <Route path="/chat/:conversationId" element={<RequireAuth><Chat /></RequireAuth>} />
          <Route path="/request/:token" element={<RequireAuth><RequestPage /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
