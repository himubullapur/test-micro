import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Patients } from './pages/Patients';
import { Samples } from './pages/Samples';
import { Processing } from './pages/Processing';
import { Reports } from './pages/Reports';
import { Quality } from './pages/Quality';
import { Inventory } from './pages/Inventory';
import { Equipment } from './pages/Equipment';
import { Academic } from './pages/Academic';
import { Research } from './pages/Research';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/" element={<ProtectedRoute module="dashboard"><Dashboard /></ProtectedRoute>} />
            <Route path="/patients" element={<ProtectedRoute module="patients"><Patients /></ProtectedRoute>} />
            <Route path="/samples" element={<ProtectedRoute module="samples"><Samples /></ProtectedRoute>} />
            <Route path="/processing" element={<ProtectedRoute module="processing"><Processing /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute module="reports"><Reports /></ProtectedRoute>} />
            <Route path="/quality" element={<ProtectedRoute module="quality"><Quality /></ProtectedRoute>} />
            <Route path="/inventory" element={<ProtectedRoute module="inventory"><Inventory /></ProtectedRoute>} />
            <Route path="/equipment" element={<ProtectedRoute module="equipment"><Equipment /></ProtectedRoute>} />
            <Route path="/academic" element={<ProtectedRoute module="academic"><Academic /></ProtectedRoute>} />
            <Route path="/research" element={<ProtectedRoute module="research"><Research /></ProtectedRoute>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
