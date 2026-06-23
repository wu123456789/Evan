import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Table, Spin } from 'antd'
import {
  TeamOutlined,
  CalendarOutlined,
  DollarOutlined,
  WarningOutlined
} from '@ant-design/icons'
import type { DashboardStats } from '../types'

export default function Dashboard(): React.JSX.Element {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async (): Promise<void> => {
    try {
      const data = await window.api.stats.dashboard()
      setStats(data as DashboardStats)
    } catch (err) {
      console.error('Failed to load stats:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '200px auto' }} />
  }

  const progressColumns = [
    { title: '学生', dataIndex: 'name', key: 'name' },
    { title: '最近学科', dataIndex: 'subject', key: 'subject' },
    { title: '掌握情况', dataIndex: 'mastery', key: 'mastery' },
    { title: '日期', dataIndex: 'date', key: 'date' }
  ]

  const courseCountColumns = [
    { title: '学生', dataIndex: 'name', key: 'name' },
    { title: '上课次数', dataIndex: 'count', key: 'count' }
  ]

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="学生总数" value={stats?.totalStudents || 0} prefix={<TeamOutlined />} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="课程总数"
              value={stats?.totalCourses || 0}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="已收金额"
              value={stats?.totalPaid || 0}
              precision={0}
              prefix={<DollarOutlined />}
              suffix="元"
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="待收金额"
              value={stats?.totalUnpaid || 0}
              precision={0}
              prefix={<WarningOutlined />}
              suffix="元"
              valueStyle={{ color: stats?.totalUnpaid ? '#cf1322' : undefined }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="最近学习情况">
            <Table
              dataSource={stats?.studentProgress || []}
              columns={progressColumns}
              rowKey="id"
              size="small"
              pagination={false}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="学生上课统计">
            <Table
              dataSource={stats?.studentCourseCount || []}
              columns={courseCountColumns}
              rowKey="id"
              size="small"
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
