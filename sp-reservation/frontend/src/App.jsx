// App.jsx
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useNavigate,
} from "react-router-dom";
import "./App.css";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Overview from "./pages/my-overview/Overview";
import LabCalendar from "./pages/my-labcalendar/LabCalendar";
import Equipment from "./pages/my-resources/Equipment";
import Rooms from "./pages/my-resources/Rooms";
import MyProfile from "./pages/my-profile/MyProfile";
import Users from "./pages/my-users/Users";
import Approvals from "./pages/my-approvals/Approvals";
import Login from "./pages/login/Login";
import FillProfileInfo from "./pages/login/FillProfileInfo";
import { fetchCurrentUser, logoutUser } from "./api/auth";

// Simple waiting screen shown after a new user submits FillProfileInfo
function PendingApprovalScreen({ user, onRefresh, onSignOut }) {
  const [checking, setChecking] = useState(false);
  const isDisapproved = user?.approvalStatus === "disapproved";

  const handleCheck = async () => {
    setChecking(true);
    try {
      await onRefresh();
    } finally {
      setChecking(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-b from-[#D7EFFB] via-[#E9F7EF] to-white px-5 py-10 text-[#0A5C32]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 h-105 w-210 -translate-x-1/2 rounded-full bg-linear-to-r from-[#008ED6]/15 via-[#68C143]/12 to-[#00A651]/15 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md text-center">
        <header className="mb-6">
          <h1 className="m-0 text-[32px] leading-tight font-bold tracking-[-0.04em] text-[#4B4742]">
            ABTLab<span className="text-[#00A651]">Reserve</span>
          </h1>
        </header>

        <section className="rounded-3xl border border-white/95 bg-linear-to-b from-[#E5F4FC] via-[#F4FBF7] to-white p-8 shadow-[0_20px_50px_rgba(0,142,214,0.10)]">
          <h2 className="mt-0 mb-2 text-lg font-bold text-[#0A5C32]">
            {isDisapproved
              ? "Registration Disapproved"
              : "Please wait for admin to approve your request"}
          </h2>

          <p className="mt-0 mb-6 text-sm leading-6 text-[#2F6F4E]">
            {isDisapproved
              ? `Your access request for ${user?.email} was not approved. Please contact the laboratory administrator for assistance.`
              : `Thank you, ${user?.firstName || "User"}. Your profile (${user?.email}) has been submitted and is currently pending administrator review.`}
          </p>

          <div className="flex flex-col gap-3">
            {!isDisapproved && (
              <button
                type="button"
                disabled={checking}
                onClick={handleCheck}
                className="h-11 w-full cursor-pointer rounded-xl border-0 bg-[#00A651] text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,166,81,0.24)] transition-colors hover:bg-[#008F46] disabled:opacity-60"
              >
                {checking ? "Checking status…" : "Check Approval Status"}
              </button>
            )}

            <button
              type="button"
              onClick={onSignOut}
              className="h-11 w-full cursor-pointer rounded-xl border border-[#C7E3D4] bg-white text-sm font-semibold text-[#2F6F4E] transition-colors hover:bg-[#F2FBF6]"
            >
              Sign Out
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}

// The frame around every authenticated & approved page: top bar, sidebar, and <Outlet />.
function MainLayout({ user, onSignOut }) {
  const currentRole = user?.role || "user";

  return (
    <div className="app">
      <Header user={user} />

      <div className="app__body">
        <Sidebar role={currentRole} onSignOut={onSignOut} />

        <main className="app__main">
          <div className="app__content">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

function AppRoutes() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);

  const loadUser = async () => {
    try {
      const current = await fetchCurrentUser();
      setUser(current);
    } catch {
      setUser(null);
    } finally {
      setLoadingSession(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const handleAuthenticated = (authenticatedUser) => {
    setUser(authenticatedUser);
    if (authenticatedUser.approvalStatus === "incomplete") {
      navigate("/complete-profile", { replace: true });
    } else if (authenticatedUser.approvalStatus !== "approved") {
      navigate("/pending-approval", { replace: true });
    } else {
      navigate("/overview", { replace: true });
    }
  };

  const handleSignOut = async () => {
    await logoutUser();
    setUser(null);
    navigate("/login", { replace: true });
  };

  if (loadingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4FBF7] text-sm font-semibold text-[#0A5C32]">
        Loading ABTLabReserve…
      </div>
    );
  }

  const isSignedIn = Boolean(user);
  const status = user?.approvalStatus;
  const isApproved = isSignedIn && status === "approved";

  // Helper that sends any user to whichever screen matches their current state
  const defaultRoute = !isSignedIn
    ? "/login"
    : status === "incomplete"
    ? "/complete-profile"
    : !isApproved
    ? "/pending-approval"
    : "/overview";

  return (
    <Routes>
      {/* 1. Login page (only when signed out) */}
      <Route
        path="/login"
        element={
          isSignedIn ? (
            <Navigate to={defaultRoute} replace />
          ) : (
            <Login
              onLogin={handleAuthenticated}
              onGoogleSignIn={handleAuthenticated}
            />
          )
        }
      />

      {/* 2. TEMPORARY DIRECT PREVIEW: Comment this block out and uncomment the guarded block below when done */}
      {/* <Route
        path="/complete-profile"
        element={
          <FillProfileInfo
            user={
              user || {
                firstName: "Haira",
                lastName: "Espinocilla",
                email: "preview@up.edu.ph",
              }
            }
            onCompleted={handleAuthenticated}
            onLogout={handleSignOut}
          />
        }
      /> */}

      {/* REAL GUARDED ROUTE (Uncomment when done previewing): */}
      <Route
        path="/complete-profile"
        element={
          isSignedIn && status === "incomplete" ? (
            <FillProfileInfo
              user={user}
              onCompleted={handleAuthenticated}
              onLogout={handleSignOut}
            />
          ) : (
            <Navigate to={defaultRoute} replace />
          )
        }
      />
     

      {/* 3. Waiting screen (profile submitted, awaiting admin approval) */}
      <Route
        path="/pending-approval"
        element={
          isSignedIn && (status === "pending" || status === "disapproved") ? (
            <PendingApprovalScreen
              user={user}
              onRefresh={loadUser}
              onSignOut={handleSignOut}
            />
          ) : (
            <Navigate to={defaultRoute} replace />
          )
        }
      />

      {/* 4. Main application (only approved users) */}
      <Route
        element={
          isApproved ? (
            <MainLayout user={user} onSignOut={handleSignOut} />
          ) : (
            <Navigate to={defaultRoute} replace />
          )
        }
      >
        <Route path="/overview" element={<Overview user={user} />} />
        <Route path="/calendar" element={<LabCalendar user={user} />} />
        <Route
          path="/equipment"
          element={<Equipment role={user?.role} user={user} />}
        />
        <Route path="/rooms" element={<Rooms role={user?.role} user={user} />} />
        <Route
          path="/profile"
          element={<MyProfile user={user} onUserUpdated={setUser} />}
        />

        {/* Admin-only routes */}
        <Route
          path="/users"
          element={
            user?.role === "admin" ? (
              <Users />
            ) : (
              <Navigate to="/overview" replace />
            )
          }
        />
        <Route
          path="/approvals"
          element={
            user?.role === "admin" ? (
              <Approvals />
            ) : (
              <Navigate to="/overview" replace />
            )
          }
        />
      </Route>

      {/* Root and fallback addresses */}
      <Route path="/" element={<Navigate to={defaultRoute} replace />} />
      <Route path="*" element={<Navigate to={defaultRoute} replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;