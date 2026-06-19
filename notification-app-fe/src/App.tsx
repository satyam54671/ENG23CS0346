import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { NotificationsPage } from './pages/NotificationsPage';
import { PriorityInboxPage } from './pages/PriorityInboxPage';
import { AnalyticsPage } from './pages/AnalyticsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/notifications" replace />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="priority" element={<PriorityInboxPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="*" element={<Navigate to="/notifications" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
