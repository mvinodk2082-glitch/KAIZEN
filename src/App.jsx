import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { KaizenProvider } from "./store/KaizenStore";
import AppShell from "./layout/AppShell";
import Dashboard from "./pages/Dashboard";
import MyKaizens from "./pages/MyKaizens";
import AllKaizens from "./pages/AllKaizens";
import SubmitKaizen from "./pages/SubmitKaizen";
import Trending from "./pages/Trending";
import Analytics from "./pages/Analytics";
import Teams from "./pages/Teams";
import Users from "./pages/Users";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import Help from "./pages/Help";
import KaizenDetail from "./pages/KaizenDetail";

// Vite injects BASE_URL from vite.config.js `base` (e.g. "/KAIZEN/" on GitHub Pages).
const routerBasename =
  import.meta.env.BASE_URL === "/"
    ? undefined
    : import.meta.env.BASE_URL.replace(/\/$/, "");

export default function App() {
  return (
    <KaizenProvider>
      <BrowserRouter basename={routerBasename}>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Dashboard />} />
            <Route path="my-kaizens" element={<MyKaizens />} />
            <Route path="all-kaizens" element={<AllKaizens />} />
            <Route path="submit" element={<SubmitKaizen />} />
            <Route path="trending" element={<Trending />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="teams" element={<Teams />} />
            <Route path="users" element={<Users />} />
            <Route path="settings" element={<Settings />} />
            <Route path="help" element={<Help />} />
            <Route path="profile" element={<Profile />} />
            <Route path="kaizens/:id" element={<KaizenDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </KaizenProvider>
  );
}
