import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@/components/theme-provider';
import { AppProvider } from '@/contexts/AppContext';
import { CategoriesProvider } from '@/contexts/CategoriesContext';
import { AccessibilityProvider } from '@/components/accessibility/AccessibilityProvider';
import { Toaster } from '@/components/ui/sonner';
import Index from '@/pages/Index';
import About from '@/pages/About';
import Contact from '@/pages/Contact';
import Admin from '@/pages/Admin';
import CategoryPage from '@/components/CategoryPage';
import NotFound from '@/pages/NotFound';
import DynamicTabPage from '@/components/DynamicTabPage';
import BookViewer from '@/components/BookViewer';
import './App.css';

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <AccessibilityProvider>
        <AppProvider>
          <CategoriesProvider>
            <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <div className="App">
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/page/:pageId" element={<BookViewer />} />
                  <Route path="/category/:categorySlug" element={<CategoryPage />} />
                  <Route path="/:categorySlug" element={<CategoryPage />} />
                  <Route path="*" element={<DynamicTabPage />} />
                </Routes>
                <Toaster />
              </div>
            </Router>
          </CategoriesProvider>
        </AppProvider>
      </AccessibilityProvider>
    </ThemeProvider>
  );
}

export default App;