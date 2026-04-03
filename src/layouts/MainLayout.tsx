import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useScrollRestore } from '@/lib/scrollRestore';
import { saveRoute, loadRoute } from '@/lib/persistState';

const MainLayout = () => {
  useScrollRestore();
  const location = useLocation();
  const navigate = useNavigate();
  const hasRestoredRef = useRef(false);

  useEffect(() => {
    const full = location.pathname + location.search;
    saveRoute(full);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (hasRestoredRef.current) return;
    hasRestoredRef.current = true;
    if (location.pathname !== '/') return;
    const saved = loadRoute();
    if (saved && saved !== '/') {
      navigate(saved, { replace: true });
    }
  }, [location.pathname, navigate]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
