import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Course from "./pages/Course";
import { getUser } from "./app/auth";
import Navbar from "./components/Navbar";

function Private({ children }: { children: JSX.Element }) {
  return getUser() ? children : <Navigate to="/login" replace />;
}

export default function RoutesApp() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/app" element={<Private><Profile /></Private>} />
        <Route path="/courses/:id" element={<Private><Course /></Private>} />
      </Routes>
    </>
  );
}
