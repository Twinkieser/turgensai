import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './hooks/useTranslation';
import { AuthProvider } from './hooks/useAuth';
import { LoyaltyProvider } from './hooks/useLoyalty';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import AccommodationDetail from './pages/AccommodationDetail';
import Checkout from './pages/Checkout';
import AdminDashboard from './pages/AdminDashboard';
import { useAuth } from './hooks/useAuth';

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAdmin, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return isAdmin ? <>{children}</> : <Navigate to="/" />;
};

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <LoyaltyProvider>
          <Router>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/catalog" element={<Catalog />} />
                  <Route path="/accommodation/:id" element={<AccommodationDetail />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/admin/*" element={
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                  } />
                </Routes>
              </main>
            </div>
          </Router>
        </LoyaltyProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
