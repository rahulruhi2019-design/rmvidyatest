import React from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { TopUtilityBar } from './components/TopUtilityBar';
import { AppProvider, useApp } from './context/AppContext';
import { AdminCmsPage } from './pages/AdminCmsPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { CandidateLoginPage } from './pages/CandidateLoginPage';
import { CandidateRegisterPage } from './pages/CandidateRegisterPage';
import { HomePage } from './pages/HomePage';
import { McqDashboardPage } from './pages/McqDashboardPage';
import { McqTestPage } from './pages/McqTestPage';
import { ResultDashboardPage } from './pages/ResultDashboardPage';
import { StenographyTestPage } from './pages/StenographyTestPage';
import { TypingTestPage } from './pages/TypingTestPage';

const AppRouter: React.FC = () => {
  const { route } = useApp();

  if (route.path === '/admin-login') {
    return <AdminLoginPage />;
  }

  if (route.path === '/admin') {
    return <AdminCmsPage />;
  }

  const renderPage = () => {
    switch (route.path) {
      case '/':
        return <HomePage />;
      case '/register':
        return <CandidateRegisterPage />;
      case '/login':
        return <CandidateLoginPage />;
      case '/mcq-dashboard':
        return <McqDashboardPage />;
      case '/mcq-test':
        return <McqTestPage />;
      case '/typing-test':
        return <TypingTestPage />;
      case '/steno-test':
        return <StenographyTestPage />;
      case '/results':
        return <ResultDashboardPage />;
      default:
        return <HomePage />;
    }
  };

  const footerVariant =
    route.path === '/register' || route.path === '/login' ? 'compact' : 'full';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased">
      <TopUtilityBar />
      <Header />
      {renderPage()}
      <Footer variant={footerVariant} />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
