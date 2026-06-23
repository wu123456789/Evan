import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Typography } from 'antd'
import {
  DashboardOutlined,
  CalendarOutlined,
  TeamOutlined,
  BookOutlined,
  FolderOpenOutlined,
  DollarOutlined,
  BarChartOutlined
} from '@ant-design/icons'

const { Sider, Content, Header } = Layout
const { Title } = Typography

const menuItems = [
  {
    key: '/',
    icon: <DashboardOutlined />,
    label: '首页概览'
  },
  {
    key: '/schedule',
    icon: <CalendarOutlined />,
    label: '课程排表'
  },
  {
    key: '/students',
    icon: <TeamOutlined />,
    label: '学生管理'
  },
  {
    key: '/records',
    icon: <BookOutlined />,
    label: '学习记录'
  },
  {
    key: '/materials',
    icon: <FolderOpenOutlined />,
    label: '资料管理'
  },
  {
    key: '/fees',
    icon: <DollarOutlined />,
    label: '费用管理'
  },
  {
    key: '/statistics',
    icon: <BarChartOutlined />,
    label: '数据统计'
  }
]

export default function AppLayout(): React.JSX.Element {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  // Find the best matching key
  const getSelectedKey = (): string => {
    if (location.pathname === '/') return '/'
    for (const item of menuItems) {
      if (item.key !== '/' && location.pathname.startsWith(item.key)) {
        return item.key
      }
    }
    return '/'
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
        width={200}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 10
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 16px'
          }}
        >
          {collapsed ? (
            <Title level={5} style={{ color: '#fff', margin: 0 }}>
              🏫
            </Title>
          ) : (
            <Title level={4} style={{ color: '#fff', margin: 0 }}>
              🏫 家教管理
            </Title>
          )}
        </div>
        <Menu
          theme="dark"
          selectedKeys={[getSelectedKey()]}
          mode="inline"
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'all 0.2s' }}>
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            borderBottom: '1px solid #f0f0f0',
            display: 'flex',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            zIndex: 9
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            {menuItems.find((item) => item.key === getSelectedKey())?.label || '首页概览'}
          </Title>
        </Header>
        <Content style={{ margin: 24, minHeight: 280 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
