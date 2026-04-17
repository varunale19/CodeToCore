import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import AdminPage from "./pages/AdminPage";
import DashboardPage from "./pages/DashboardPage";
import TopicPage from "./pages/TopicPage";
import ExamPage from "./pages/ExamPage";
import DsaSheetsPage from "./pages/DsaSheetsPage";
import SubjectsPage from "./pages/SubjectsPage";
import SubjectTopicsPage from "./pages/SubjectTopicsPage";
import Navbar from "./components/Navbar";

function Guard({ role, children }) {
  const raw = localStorage.getItem("user");
  const token = localStorage.getItem("token");
  console.log("Guard - User data from localStorage:", raw);
  console.log("Guard - Token from localStorage:", token);
  
  if (!raw) {
    console.log("Guard - No user data found, redirecting to login");
    return <Navigate to="/" replace />;
  }
  
  const user = JSON.parse(raw);
  console.log("Guard - Parsed user:", user);
  console.log("Guard - Required role:", role);
  console.log("Guard - User role:", user.role);
  
  if (role && user.role !== role) {
    console.log("Guard - Role mismatch, redirecting to login");
    return <Navigate to="/" replace />;
  }
  
  console.log("Guard - Authentication successful");
  return children;
}

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");
  const isLoginRoute = location.pathname === "/";
  
  // Hide global navbar for Admin and Login pages since they have custom UI
  const showNavbar = !isAdminRoute && !isLoginRoute;

  return (
    <div className="app">
      {showNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route
          path="/admin"
          element={
            <Guard role="admin">
              <AdminPage />
            </Guard>
          }
        />
        <Route
          path="/dashboard"
          element={
            <Guard role="user">
              <DashboardPage />
            </Guard>
          }
        />
        <Route
          path="/dashboard/dsa"
          element={
            <Guard role="user">
              <DsaSheetsPage />
            </Guard>
          }
        />
        <Route
          path="/dashboard/topic/:topicId"
          element={
            <Guard role="user">
              <TopicPage />
            </Guard>
          }
        />
        <Route
          path="/dashboard/subjects"
          element={
            <Guard role="user">
              <SubjectsPage />
            </Guard>
          }
        />
        <Route
          path="/dashboard/subjects/:subject/topics"
          element={
            <Guard role="user">
              <SubjectTopicsPage />
            </Guard>
          }
        />
        <Route
          path="/dashboard/exam/:subject"
          element={
            <Guard role="user">
              <ExamPage />
            </Guard>
          }
        />
        <Route
          path="/dashboard/exam/:subject/:topic"
          element={
            <Guard role="user">
              <ExamPage />
            </Guard>
          }
        />
      </Routes>
    </div>
  );
}
