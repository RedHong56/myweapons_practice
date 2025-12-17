import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import LoginPage from "./pages/LoginPage";
import BoardPage from "./pages/BoardPage";
import WritePage from "./pages/WritePage";
import DetailPage from "./pages/DetailPage";
import EditPage from "./pages/EditPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />

      {/* Protected Routes Wrapper */}
      <Route element={<ProtectedRoute />}>
        <Route path="/boards" element={<BoardPage />} />
        <Route path="/write" element={<WritePage />} />
        <Route path="/detail/:boardId" element={<DetailPage />} />
        <Route path="/edit/:boardId" element={<EditPage />} />
      </Route>
    </Routes>
  );
}