import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SentraProvider } from './context/SentraContext';
import { AppShell } from './components/layout/AppShell';
import { CockpitHomePage } from './pages/CockpitHomePage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { RegisterVehiclePage } from './pages/RegisterVehiclePage';
import { PassportPage } from './pages/PassportPage';
import { ConfigurationPage } from './pages/ConfigurationPage';
import { OccupantsPage } from './pages/OccupantsPage';
import { SimulateIncidentPage } from './pages/SimulateIncidentPage';
import { ResponderViewPage } from './pages/ResponderViewPage';
import { QrCapsulePage } from './pages/QrCapsulePage';
import { AuditLogPage } from './pages/AuditLogPage';
import { AssistPage } from './pages/AssistPage';
import { CrashTakeoverView } from './pages/CrashTakeoverView';
import { MapPage } from './pages/MapPage';
import { ProfilePage } from './pages/ProfilePage';
import { MediaPage } from './pages/MediaPage';

function WithShell({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

export default function App() {
  return (
    <SentraProvider>
      <HashRouter>
        <Routes>
          <Route
            path="/"
            element={
              <WithShell>
                <CockpitHomePage />
              </WithShell>
            }
          />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/crash-mode" element={<CrashTakeoverView />} />
          <Route
            path="/dashboard"
            element={
              <WithShell>
                <DashboardPage />
              </WithShell>
            }
          />
          <Route
            path="/register"
            element={
              <WithShell>
                <RegisterVehiclePage />
              </WithShell>
            }
          />
          <Route
            path="/passport"
            element={
              <WithShell>
                <PassportPage />
              </WithShell>
            }
          />
          <Route
            path="/passport/:vehicleId"
            element={
              <WithShell>
                <PassportPage />
              </WithShell>
            }
          />
          <Route
            path="/configuration"
            element={
              <WithShell>
                <ConfigurationPage />
              </WithShell>
            }
          />
          <Route
            path="/occupants"
            element={
              <WithShell>
                <OccupantsPage />
              </WithShell>
            }
          />
          <Route
            path="/simulate"
            element={
              <WithShell>
                <SimulateIncidentPage />
              </WithShell>
            }
          />
          <Route
            path="/responder"
            element={
              <WithShell>
                <ResponderViewPage />
              </WithShell>
            }
          />
          <Route
            path="/responder/:vehicleId"
            element={
              <WithShell>
                <ResponderViewPage />
              </WithShell>
            }
          />
          <Route
            path="/qr"
            element={
              <WithShell>
                <QrCapsulePage />
              </WithShell>
            }
          />
          <Route
            path="/scan/:token"
            element={
              <WithShell>
                <QrCapsulePage />
              </WithShell>
            }
          />
          <Route
            path="/assist"
            element={
              <WithShell>
                <AssistPage />
              </WithShell>
            }
          />
          <Route
            path="/map"
            element={
              <WithShell>
                <MapPage />
              </WithShell>
            }
          />
          <Route
            path="/profile"
            element={
              <WithShell>
                <ProfilePage />
              </WithShell>
            }
          />
          <Route
            path="/media"
            element={
              <WithShell>
                <MediaPage />
              </WithShell>
            }
          />
          <Route
            path="/audit"
            element={
              <WithShell>
                <AuditLogPage />
              </WithShell>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </SentraProvider>
  );
}
