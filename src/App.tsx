import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { MainLayout } from './components/layout/MainLayout'
import { Dashboard } from './features/dashboard/components/Dashboard'
import { CallList } from './features/calls/components/CallList'
import { CallDetail } from './features/calls/components/CallDetail'
import { UploadForm } from './features/upload/components/UploadForm'
import { AgentList } from './features/agents/components/AgentList'
import { CompanyList } from './features/companies/components/CompanyList'
import { ProjectList } from './features/projects/components/ProjectList'
import { TeamList } from './features/teams/components/TeamList'
import { UserList } from './features/users/components/UserList'
import { Intro } from './features/intro/components/Intro'
import { useProfileStore } from './store/profileStore'
import { ROUTES } from './constants/routes'

function ProtectedLayout() {
  const selectedProfile = useProfileStore((state) => state.selectedProfile)

  if (!selectedProfile) {
    return <Navigate to={ROUTES.INTRO} replace />
  }

  return <MainLayout />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.INTRO} element={<Intro />} />
        <Route path="/" element={<ProtectedLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="calls" element={<CallList />} />
          <Route path="calls/:id" element={<CallDetail />} />
          <Route path="upload" element={<UploadForm />} />
          <Route path="agents" element={<AgentList />} />
          <Route path="companies" element={<CompanyList />} />
          <Route path="projects" element={<ProjectList />} />
          <Route path="teams" element={<TeamList />} />
          <Route path="users" element={<UserList />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App

