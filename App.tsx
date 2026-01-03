import React, { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { backend } from './services/mockBackend';
import { User } from './types';
import Layout from './components/Layout';
import { Login, Register } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';
import { Rooms } from './pages/Rooms';
import { ReservationsList } from './pages/ReservationsList';
import { TrainersList } from './pages/TrainersList';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const currentUser = backend.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  if (loading) return <div className="h-screen flex items-center justify-center text-ofppt">Chargement...</div>;

  return (
    <HashRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to={user.role === 'admin' ? '/admin' : '/trainer'} />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to={user.role === 'admin' ? '/admin' : '/trainer'} />} />

        {/* Admin Routes */}
        <Route path="/admin/*" element={
          user && user.role === 'admin' ? (
            <Layout user={user} setUser={setUser}>
              <Routes>
                <Route path="/" element={<AdminDashboard />} />
                <Route path="/rooms" element={<Rooms user={user} />} />
                <Route path="/trainers" element={<TrainersList />} />
                <Route path="/reservations" element={<ReservationsList user={user} />} />
              </Routes>
            </Layout>
          ) : <Navigate to="/login" />
        } />

        {/* Trainer Routes */}
        <Route path="/trainer/*" element={
          user && user.role === 'trainer' ? (
            <Layout user={user} setUser={setUser}>
               <Routes>
                <Route path="/" element={<div className="p-8 text-center text-gray-600 text-xl">Bienvenue sur votre espace Formateur, {user.name}</div>} />
                <Route path="/rooms" element={<Rooms user={user} />} />
                <Route path="/reservations" element={<ReservationsList user={user} />} />
               </Routes>
            </Layout>
          ) : <Navigate to="/login" />
        } />

        {/* Default Redirect */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </HashRouter>
  );
};

export default App;