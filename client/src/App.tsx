import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider, message, Spin } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { lazy, Suspense } from 'react';
import MainLayout from './components/Layout/MainLayout';

// Lazy load page components for code splitting
const Dashboard = lazy(() => import('./pages/Dashboard'));
const DataEntry = lazy(() => import('./pages/DataEntry'));
const DataAnalysis = lazy(() => import('./pages/DataAnalysis'));
const ReportGeneration = lazy(() => import('./pages/ReportGeneration'));
const Settings = lazy(() => import('./pages/Settings'));

// Configure message globally
message.config({
  top: 80,
  duration: 3,
  maxCount: 3,
});

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center h-screen">
    <Spin size="large" tip="加载中..." />
  </div>
);

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <BrowserRouter>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="data-entry" element={<DataEntry />} />
              <Route path="data-analysis" element={<DataAnalysis />} />
              <Route path="report-generation" element={<ReportGeneration />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
