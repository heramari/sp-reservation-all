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
import PendingApproval from "./pages/login/PendingApproval";
import { fetchCurrentUser, logoutUser } from "./api/auth";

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
      navigate(
        authenticatedUser.role === "admin" ? "/overview" : "/calendar",
        { replace: true }
      );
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
  const homeRoute = user?.role === "admin" ? "/overview" : "/calendar";

  const defaultRoute = !isSignedIn
    ? "/login"
    : status === "incomplete"
    ? "/complete-profile"
    : !isApproved
    ? "/pending-approval"
    : homeRoute;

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

      {/* 2. Onboarding (incomplete profile) */}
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
            <PendingApproval user={user} onSignOut={handleSignOut} />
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
        <Route path="/calendar" element={<LabCalendar user={user} />} />
        <Route path="/calendar/booking-details" element={<LabCalendar user={user} />} />
        <Route
          path="/equipment"
          element={
            <Equipment
              role={user?.role}
              user={user}
              onBookEquipment={(item, date) =>
                navigate("/calendar", {
                  state: {
                    prefillDate: date.toISOString(),
                    prefillEquipment: item,
                  },
                })
              }
            />
          }
        />
        <Route
          path="/equipment/:equipmentId"
          element={
            <Equipment
              role={user?.role}
              user={user}
              onBookEquipment={(item, date) =>
                navigate("/calendar", {
                  state: {
                    prefillDate: date.toISOString(),
                    prefillEquipment: item,
                  },
                })
              }
            />
          }
        />

        <Route
          path="/rooms"
          element={
            <Rooms
              role={user?.role}
              user={user}
              onBookRoom={(room, date) =>
                navigate("/calendar", {
                  state: {
                    prefillDate: date.toISOString(),
                    prefillRoomId: room.roomId,
                  },
                })
              }
            />
          }
        />
        <Route
          path="/rooms/:roomId"
          element={
            <Rooms
              role={user?.role}
              user={user}
              onBookRoom={(room, date) =>
                navigate("/calendar", {
                  state: {
                    prefillDate: date.toISOString(),
                    prefillRoomId: room.roomId,
                  },
                })
              }
            />
          }
        />
        <Route
          path="/profile"
          element={<MyProfile user={user} onUserUpdated={setUser} />}
        />

        {/* Admin-only routes */}
        <Route
          path="/overview"
          element={
            user?.role === "admin" ? (
              <Overview user={user} />
            ) : (
              <Navigate to="/calendar" replace />
            )
          }
        />
        <Route
          path="/users"
          element={
            user?.role === "admin" ? (
              <Users />
            ) : (
              <Navigate to="/calendar" replace />
            )
          }
        />
        <Route
          path="/approvals"
          element={
            user?.role === "admin" ? (
              <Approvals />
            ) : (
              <Navigate to="/calendar" replace />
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