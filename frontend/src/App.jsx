import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import './App.css';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return (
    <div className="app-shell">
      <NavBar />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<LoginPage />} />

          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookParcelPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute>
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/agent"
            element={
              <ProtectedRoute requiredRole="agent" redirectTo="/my-parcels">
                <Suspense
                  fallback={
                    <div className="loading-state">Loading agent tools…</div>
                  }
                >
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
