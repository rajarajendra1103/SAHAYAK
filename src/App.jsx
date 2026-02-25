import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Layout,
  FileText,
  Image as ImageIcon,
  PenTool,
  BookOpen,
  Search,
  Settings,
  User,
  PlusCircle,
  BarChart2,
  Folder,
  Menu,
  X
} from 'lucide-react';

/* Pages */
import Dashboard from './pages/Dashboard';
import InputHub from './pages/InputHub';
import WorksheetGenerator from './pages/WorksheetGenerator';
import VisualAids from './pages/VisualAids';
import DigitalBoard from './pages/DigitalBoard';
import LocalStories from './pages/LocalStories';
import MediaSearch from './pages/MediaSearch';
import SmartDictionary from './pages/SmartDictionary';
import LiveTest from './pages/LiveTest';
import FileManager from './pages/FileManager';
import Profile from './pages/Profile';
import ReloadPrompt from './components/ReloadPrompt';

const Navigation = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', name: 'Home', icon: Home },
    { path: '/hub', name: 'Input Hub', icon: PlusCircle },
    { path: '/worksheets', name: 'Worksheets', icon: FileText },
    { path: '/visual-aids', name: 'Visual Aids', icon: ImageIcon },
    { path: '/board', name: 'Digital Board', icon: PenTool },
    { path: '/stories', name: 'Stories', icon: BookOpen },
    { path: '/search', name: 'Search', icon: Search },
    { path: '/dictionary', name: 'Dictionary', icon: BookOpen },
    { path: '/tests', name: 'Tests', icon: BarChart2 },
    { path: '/files', name: 'Files', icon: Folder },
  ];

  return (
    <>
      <nav className="nav-container desktop-nav">
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold'
          }}>S</div>
          <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Sahayak</h2>
        </Link>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <Link
            to="/dictionary"
            style={{
              textDecoration: 'none',
              color: location.pathname === '/dictionary' ? 'var(--primary)' : 'var(--text-muted)',
              fontWeight: location.pathname === '/dictionary' ? '700' : '500',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            <BookOpen size={18} />
            Smart Dictionary
          </Link>
          <div style={{ width: '1px', background: '#e2e8f0', margin: '0 10px' }}></div>
          <Link to="/profile" style={{ color: 'var(--text-muted)' }}>
            <User size={24} style={{ cursor: 'pointer' }} />
          </Link>
        </div>
      </nav>

      {/* Floating Unique Dock Navigation - Primary for Mobile, Quick Access for Desktop */}
      <div style={{
        position: 'fixed',
        bottom: '25px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        background: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(20px) saturate(180%)',
        padding: '10px 14px',
        borderRadius: '30px',
        border: '1px solid rgba(255, 255, 255, 0.4)',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.12)',
        gap: '8px',
        maxWidth: '95vw',
        overflowX: 'auto',
        scrollbarWidth: 'none'
      }}>
        {[
          { path: '/', name: 'Home', icon: Home, color: '#6366f1' },
          { path: '/hub', name: 'Hub', icon: PlusCircle, color: '#8b5cf6' },
          { path: '/worksheets', name: 'Works', icon: FileText, color: '#f59e0b' },
          { path: '/board', name: 'Board', icon: PenTool, color: '#ec4899' },
          { path: '/tests', name: 'Tests', icon: BarChart2, color: '#10b981' },
          { path: '/search', name: 'Search', icon: Search, color: '#06b6d4' }
        ].map(item => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{ textDecoration: 'none' }}
            >
              <motion.div
                whileHover={{ y: -5, scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: isActive ? '8px 18px' : '8px 12px',
                  borderRadius: '22px',
                  background: isActive ? item.color : 'transparent',
                  color: isActive ? 'white' : 'var(--text-muted)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: isActive ? `0 8px 20px ${item.color}44` : 'none',
                  whiteSpace: 'nowrap'
                }}
              >
                <item.icon size={20} />
                {isActive && (
                  <motion.span
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 'auto', opacity: 1 }}
                    style={{ fontSize: '0.85rem', fontWeight: '700', overflow: 'hidden' }}
                  >
                    {item.name}
                  </motion.span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </>
  );
};

function App() {
  return (
    <Router>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navigation />
        <ReloadPrompt />
        <main className="main-content" style={{ flex: 1, padding: '1rem', display: 'flex', flexDirection: 'column' }}>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/hub" element={<InputHub />} />
              <Route path="/worksheets" element={<WorksheetGenerator />} />
              <Route path="/visual-aids" element={<VisualAids />} />
              <Route path="/board" element={<DigitalBoard />} />
              <Route path="/stories" element={<LocalStories />} />
              <Route path="/search" element={<MediaSearch />} />
              <Route path="/dictionary" element={<SmartDictionary />} />
              <Route path="/tests" element={<LiveTest />} />
              <Route path="/files" element={<FileManager />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </Router>
  );
}

export default App;
