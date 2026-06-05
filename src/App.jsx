import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import './App.css'

import MainLayout from "./layouts/MainLayout";
import Home from "./pages/static/HomePage";
import Learn from "./pages/static/LearnPage";
import About from "./pages/static/AboutPage";
import SignIn from "./pages/auth/SignInPage";
import SignUp from "./pages/auth/SignUpPage";
import DocsEditorPage from "./pages/docs/DocsEditorPage";
import GoogleAuthPage from "./pages/auth/GoogleAuthPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import DashboardPage from "./pages/user/DashboardPage";
import ProfilePage from "./pages/user/ProfilePage";
import GuestRoute from "./components/common/GuestRoute";
import ProtectedRoute from "./components/common/ProtectedRoute";
import ResetPasswordRoute from "./components/common/ResetPasswordRoute";
import useAuthStore from "./stores/useAuthStore";
import LoadingScreen from "./components/common/LoadingScreen";

function App() {
  const { fetchProfile, userInfo, isInitialized } = useAuthStore();

  /**
   * ตอน App mount: ลอง restore session จาก HttpOnly Cookie
   * - ถ้า userInfo ใน persist มีข้อมูล → ให้ app ทำงานต่อได้เลย (isInitialized = true) แล้วดึงข้อมูลอัปเดตในพื้นหลัง
   * - ถ้าไม่มี userInfo → หมายถึงเป็น Guest ไม่ต้องดึงข้อมูลเพื่อหลีกเลี่ยง error 401 Unauthorized
   */
  useEffect(() => {
    if (userInfo && !isInitialized) {
      // มี session ใน persist → mark initialized เพื่อให้ UI โหลดทันที
      useAuthStore.setState({ isInitialized: true });
      // แล้วอัปเดต token/profile ในพื้นหลัง
      fetchProfile();
    } else if (!userInfo && !isInitialized) {
      // ไม่มี session → เป็น Guest แน่นอน ไม่ต้องดึง profile
      useAuthStore.setState({ isInitialized: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // แสดง Loading Animation ระหว่างรอโหลด / ตรวจสอบ Session (ป้องกันการกระพริบของหน้าเว็บ)
  if (!isInitialized) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/about" element={<About />} />
          <Route path="/docs" element={<DocsEditorPage />} />
          <Route path="/docs/:id" element={<DocsEditorPage />} />
          {/* ProtectedRoute: ต้อง login ก่อนเข้า */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          {/* GuestRoute: ถ้า login แล้วจะ redirect กลับ / */}
          <Route
            path="/sign-in"
            element={
              <GuestRoute>
                <SignIn />
              </GuestRoute>
            }
          />
          <Route
            path="/sign-up"
            element={
              <GuestRoute>
                <SignUp />
              </GuestRoute>
            }
          />
          {/* Google OAuth callback — GuestRoute redirect ถ้า login แล้ว */}
          <Route
            path="/google-auth"
            element={
              <GuestRoute>
                <GoogleAuthPage />
              </GuestRoute>
            }
          />
          {/* Forgot / Reset Password — GuestRoute redirect ถ้า login แล้ว */}
          <Route
            path="/forgot-password"
            element={
              <GuestRoute>
                <ForgotPasswordPage />
              </GuestRoute>
            }
          />
          <Route
            path="/reset-password"
            element={
              <GuestRoute>
                <ResetPasswordRoute>
                  <ResetPasswordPage />
                </ResetPasswordRoute>
              </GuestRoute>
            }
          />
        </Route>
      </Routes>
    </>
  );
}

export default App;
