import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import InitialLoader from './components/InitialLoader';
import Layout from './components/Layout';
import SeoHead from './components/SeoHead';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Downloads from './pages/Downloads';
import Contact from './pages/Contact';
import ErrorPage from './pages/ErrorPage';
import { initSmoothScroll, resetScrollPosition } from './utils/scrollSetup';

const IS_MAINTENANCE = import.meta.env.VITE_MAINTENANCE_MODE === 'true';

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (IS_MAINTENANCE) return undefined;
    return initSmoothScroll();
  }, []);

  useEffect(() => {
    resetScrollPosition();
  }, [pathname]);

  if (IS_MAINTENANCE) {
    return (
      <>
        <SeoHead isMaintenance />
        <ErrorPage type="503" standalone />
      </>
    );
  }

  return (
    <ErrorBoundary>
      <SeoHead />
      <InitialLoader />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="downloads" element={<Downloads />} />
          <Route path="contact" element={<Contact />} />
          <Route path="error/403" element={<ErrorPage type="403" />} />
          <Route path="error/500" element={<ErrorPage type="500" />} />
          <Route path="error/503" element={<ErrorPage type="503" />} />
          <Route path="error/network" element={<ErrorPage type="network" />} />
          <Route path="*" element={<ErrorPage type="404" />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}
