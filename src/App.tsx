import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { CallLibraryLayout } from "./components/layout/CallLibraryLayout";
import { LoadingSpinner } from "./components/common/LoadingSpinner";
import { useProfileStore } from "./store/profileStore";
import { ROUTES } from "./constants/routes";
import { ThemeProvider } from "./components/theme/ThemeProvider";
import { ProtectedAdminRoute } from "./components/routing/ProtectedAdminRoute";

// Lazy load heavy components for code splitting
const CallLibrary = lazy(() =>
  import("./features/calls/components/CallLibrary").then((m) => ({
    default: m.CallLibrary,
  }))
);
const CallDetail = lazy(() =>
  import("./features/calls/components/CallDetail").then((m) => ({
    default: m.CallDetail,
  }))
);
const AgentList = lazy(() =>
  import("./features/agents/components/AgentList").then((m) => ({
    default: m.AgentList,
  }))
);
const CompaniesPage = lazy(() =>
  import("./components/companies-page").then((m) => ({
    default: m.CompaniesPage,
  }))
);
const ProjectList = lazy(() =>
  import("./features/projects/components/ProjectList").then((m) => ({
    default: m.ProjectList,
  }))
);
const TeamPage = lazy(() =>
  import("./features/teams/components/TeamPage").then((m) => ({
    default: m.TeamPage,
  }))
);
const TeamMemberDetail = lazy(() =>
  import("./features/teams/components/TeamMemberDetail").then((m) => ({
    default: m.TeamMemberDetail,
  }))
);
const CompanyDetail = lazy(() =>
  import("./features/companies/components/CompanyDetail").then((m) => ({
    default: m.CompanyDetail,
  }))
);
const AnalyticsPage = lazy(() =>
  import("./features/analytics/components/AnalyticsPage").then((m) => ({
    default: m.AnalyticsPage,
  }))
);
const UserList = lazy(() =>
  import("./features/users/components/UserList").then((m) => ({
    default: m.UserList,
  }))
);
const RolesList = lazy(() =>
  import("./features/roles/components/RolesList").then((m) => ({
    default: m.RolesList,
  }))
);
const UserSettingsPage = lazy(() =>
  import("./features/settings/components/UserSettingsPage").then((m) => ({
    default: m.UserSettingsPage,
  }))
);
const Intro = lazy(() =>
  import("./features/intro/components/Intro").then((m) => ({
    default: m.Intro,
  }))
);

function ProtectedCallLibraryLayout() {
  const selectedProfile = useProfileStore((state) => state.selectedProfile);

  if (!selectedProfile) {
    return <Navigate to={ROUTES.ROLE_PICKER} replace />;
  }

  return <CallLibraryLayout />;
}

// Loading fallback component for lazy-loaded routes
const RouteLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <LoadingSpinner size="lg" />
  </div>
);

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path={ROUTES.ROLE_PICKER} element={<Intro />} />
            <Route path="/calls" element={<ProtectedCallLibraryLayout />}>
              <Route index element={<CallLibrary />} />
              <Route path=":id" element={<CallDetail />} />
            </Route>
            <Route path="/agents" element={<ProtectedCallLibraryLayout />}>
              <Route index element={<AgentList />} />
            </Route>
            <Route path="/companies" element={<ProtectedCallLibraryLayout />}>
              <Route index element={<CompaniesPage />} />
              <Route path=":id" element={<CompanyDetail />} />
            </Route>
            <Route path="/projects" element={<ProtectedCallLibraryLayout />}>
              <Route index element={<ProjectList />} />
            </Route>
            {/* FR7: Admin routes - Users and Roles (read-only, Tenant Admin only) */}
            {/* Note: Scorecards list omitted - no endpoint exists per FR7 requirement */}
            <Route path="/users" element={<ProtectedCallLibraryLayout />}>
              <Route
                index
                element={
                  <ProtectedAdminRoute>
                    <UserList />
                  </ProtectedAdminRoute>
                }
              />
            </Route>
            <Route path="/roles" element={<ProtectedCallLibraryLayout />}>
              <Route
                index
                element={
                  <ProtectedAdminRoute>
                    <RolesList />
                  </ProtectedAdminRoute>
                }
              />
            </Route>
            <Route path="/profile" element={<ProtectedCallLibraryLayout />}>
              <Route index element={<UserSettingsPage />} />
            </Route>
            <Route path="/team" element={<ProtectedCallLibraryLayout />}>
              <Route index element={<TeamPage />} />
            </Route>
            <Route path="/team-member" element={<ProtectedCallLibraryLayout />}>
              <Route path=":id" element={<TeamMemberDetail />} />
            </Route>
            <Route path="/analytics" element={<ProtectedCallLibraryLayout />}>
              <Route index element={<AnalyticsPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
