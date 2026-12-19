import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Downloads from './pages/Downloads';
import Contact from './pages/Contact';
import { initSmoothScroll, resetScrollPosition } from './utils/scrollSetup';

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    return initSmoothScroll();
  }, []);

  useEffect(() => {
    resetScrollPosition();
  }, [pathname]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="services" element={<Services />} />
        <Route path="downloads" element={<Downloads />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
