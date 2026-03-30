import { Navigate, Route, Routes } from "react-router-dom";
import { getStoredPhone } from "./lib/auth";
import { MainLayout } from "./components/MainLayout";
import { StandaloneLayout } from "./components/StandaloneLayout";
import { LoginPage } from "./pages/LoginPage";
import { HomePage } from "./pages/HomePage";
import { WardrobePage } from "./pages/WardrobePage";
import { AddGarmentPage } from "./pages/AddGarmentPage";
import { GarmentDetailPage } from "./pages/GarmentDetailPage";
import { SettingsPage } from "./pages/SettingsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { CommunityPage } from "./pages/CommunityPage";
import { PetPage } from "./pages/PetPage";
import { RechargePage } from "./pages/RechargePage";
import { FollowListPage } from "./pages/FollowListPage";

function Protected({ children }: { children: React.ReactNode }) {
  if (!getStoredPhone()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <StandaloneLayout>
            <LoginPage />
          </StandaloneLayout>
        }
      />
      <Route
        element={
          <Protected>
            <MainLayout />
          </Protected>
        }
      >
        <Route path="/" element={<HomePage />} />
        <Route path="/wardrobe" element={<WardrobePage />} />
        <Route path="/pet" element={<PetPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/recharge" element={<RechargePage />} />
        <Route path="/follow-list" element={<FollowListPage />} />
      </Route>
      <Route
        path="/wardrobe/add"
        element={
          <Protected>
            <StandaloneLayout>
              <AddGarmentPage />
            </StandaloneLayout>
          </Protected>
        }
      />
      <Route
        path="/wardrobe/:id"
        element={
          <Protected>
            <StandaloneLayout>
              <GarmentDetailPage />
            </StandaloneLayout>
          </Protected>
        }
      />
      <Route
        path="/settings"
        element={
          <Protected>
            <StandaloneLayout>
              <SettingsPage />
            </StandaloneLayout>
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
