import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { Toast } from './components/Toast';
import { DashboardPage } from './pages/DashboardPage';
import { PromptStudioPage } from './pages/PromptStudioPage';
import { VideoStudioPage } from './pages/VideoStudioPage';
import { ShortsStudioPage } from './pages/ShortsStudioPage';
import { MusicStudioPage } from './pages/MusicStudioPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { CommunityPage } from './pages/CommunityPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';

const ActivePage: React.FC = () => {
  const { page } = useApp();
  switch (page) {
    case 'enhancer':
      return <PromptStudioPage />;
    case 'video':
      return <VideoStudioPage />;
    case 'shorts':
      return <ShortsStudioPage />;
    case 'music':
      return <MusicStudioPage />;
    case 'templates':
      return <TemplatesPage />;
    case 'community':
      return <CommunityPage />;
    case 'history':
      return <HistoryPage />;
    case 'settings':
      return <SettingsPage />;
    case 'dashboard':
    default:
      return <DashboardPage />;
  }
};

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <ActivePage />
      </Layout>
      <Toast />
    </AppProvider>
  );
}
