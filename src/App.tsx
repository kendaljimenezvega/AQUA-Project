import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MainLayout } from "./components/layout/MainLayout";
import { CallLibraryLayout } from "./components/layout/CallLibraryLayout";
import { CallLibrary } from "./features/calls/components/CallLibrary";
import { CallDetail } from "./features/calls/components/CallDetail";
import { AgentList } from "./features/agents/components/AgentList";
import { CompanyList } from "./features/companies/components/CompanyList";
import { CompaniesPage } from "./components/companies-page";
import { ProjectList } from "./features/projects/components/ProjectList";
import { TeamPage } from "./features/teams/components/TeamPage";
import { TeamMemberDetail } from "./features/teams/components/TeamMemberDetail";
import { AnalyticsPage } from "./features/analytics/components/AnalyticsPage";
import { UserList } from "./features/users/components/UserList";
import { Intro } from "./features/intro/components/Intro";
import { useProfileStore } from "./store/profileStore";
import { ROUTES } from "./constants/routes";
import { ThemeProvider } from "./components/theme/ThemeProvider";

function ProtectedLayout() {
  const selectedProfile = useProfileStore((state) => state.selectedProfile);

  if (!selectedProfile) {
    return <Navigate to={ROUTES.INTRO} replace />;
  }

  return <MainLayout />;
}

function ProtectedCallLibraryLayout() {
  const selectedProfile = useProfileStore((state) => state.selectedProfile);

  if (!selectedProfile) {
    return <Navigate to={ROUTES.INTRO} replace />;
  }

  return <CallLibraryLayout />;
}

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path={ROUTES.INTRO} element={<Intro />} />
          <Route path="/" element={<Navigate to={ROUTES.CALLS} replace />} />
          <Route element={<ProtectedLayout />}>
            <Route path="agents" element={<AgentList />} />
            <Route path="companies" element={<CompanyList />} />
            <Route path="projects" element={<ProjectList />} />
            <Route path="users" element={<UserList />} />
          </Route>
          <Route path="/calls" element={<ProtectedCallLibraryLayout />}>
            <Route index element={<CallLibrary />} />
            <Route path=":id" element={<CallDetail />} />
          </Route>
          <Route path="/team" element={<ProtectedCallLibraryLayout />}>
            <Route index element={<TeamPage />} />
          </Route>
          <Route path="/team-member" element={<ProtectedCallLibraryLayout />}>
            <Route path=":id" element={<TeamMemberDetail />} />
          </Route>
          <Route path="/companies" element={<ProtectedCallLibraryLayout />}>
            <Route index element={<CompaniesPage />} />
          </Route>
          <Route path="/analytics" element={<ProtectedCallLibraryLayout />}>
            <Route index element={<AnalyticsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
