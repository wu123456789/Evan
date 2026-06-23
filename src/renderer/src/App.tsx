import { HashRouter, Routes, Route } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import AppLayout from './components/AppLayout'
import Dashboard from './pages/Dashboard'
import Schedule from './pages/Schedule'
import Students from './pages/Students'
import LearningRecords from './pages/LearningRecords'
import Materials from './pages/Materials'
import Fees from './pages/Fees'
import Statistics from './pages/Statistics'

function App(): React.JSX.Element {
  return (
    <ConfigProvider locale={zhCN} theme={{ token: { colorPrimary: '#1677ff' } }}>
      <HashRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="schedule" element={<Schedule />} />
            <Route path="students" element={<Students />} />
            <Route path="records" element={<LearningRecords />} />
            <Route path="materials" element={<Materials />} />
            <Route path="fees" element={<Fees />} />
            <Route path="statistics" element={<Statistics />} />
          </Route>
        </Routes>
      </HashRouter>
    </ConfigProvider>
  )
}

export default App
