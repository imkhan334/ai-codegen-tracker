import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import VistaDashboard from './pages/VistaDashboard';
import LogTask from './pages/LogTask';
import AllEntries from './pages/AllEntries';
import PlatformSnapshots from './pages/PlatformSnapshots';
import Export from './pages/Export';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<VistaDashboard />} />
          <Route path="/log-task" element={<LogTask />} />
          <Route path="/entries" element={<AllEntries />} />
          <Route path="/snapshots" element={<PlatformSnapshots />} />
          <Route path="/export" element={<Export />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
