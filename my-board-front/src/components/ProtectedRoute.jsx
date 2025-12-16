import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
    const { sessionId } = useAuth();

    if (!sessionId) {
        alert("로그인이 필요합니다!");
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}