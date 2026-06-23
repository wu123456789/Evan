import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Spin, Table, Empty } from 'antd'
import {
  TeamOutlined,
  CalendarOutlined,
  DollarOutlined
} from '@ant-design/icons'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import type { DashboardStats } from '../types'

const COLORS = ['#1677ff', '#52c41a', '#fa8c16', '#ff4d4f', '#722ed1', '#13c2c2', '#eb2f96']

export default function Statistics(): React.JSX.Element {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async (): Promise<void> => {
    try {
      const [data] = await Promise.all([
        window.api.stats.dashboard(),
      ])
      setStats(data as DashboardStats)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '200px auto' }} />
  }

  if (!stats) {
    return <Empty description="暂无数据" />
  }

  // Prepare chart data
  const courseChartData = stats.monthlyCourses?.map((item) => ({
    month: item.month,
    课程数: item.count
  })) || []

  const incomeChartData = stats.monthlyIncome?.map((item) => ({
    month: item.month,
    收入: item.amount
  })) || []

  const studentPieData = stats.studentCourseCount?.map((item) => ({
    name: item.name,
    value: item.count
  })) || []

  const progressColumns = [
    { title: '学生', dataIndex: 'name', key: 'name' },
    { title: '学科', dataIndex: 'subject', key: 'subject' },
    { title: '最近掌握情况', dataIndex: 'mastery', key: 'mastery' },
    { title: '记录日期', dataIndex: 'date', key: 'date' }
  ]

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="学生总数"
              value={stats.totalStudents}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="课程总数"
              value={stats.totalCourses}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="总收入"
              value={stats.totalFees}
              precision={0}
              prefix={<DollarOutlined />}
              suffix="元"
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic
              title="待收"
              value={stats.totalUnpaid}
              precision={0}
              prefix={<DollarOutlined />}
              suffix="元"
              valueStyle={{ color: stats.totalUnpaid ? '#cf1322' : undefined }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="月度课程趋势">
            {courseChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={courseChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="课程数" fill="#1677ff" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Empty description="暂无课程数据" />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="月度收入趋势">
            {incomeChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={incomeChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => `¥${Number(value).toFixed(0)}`} />
                  <Line
                    type="monotone"
                    dataKey="收入"
                    stroke="#52c41a"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <Empty description="暂无收入数据" />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="学生上课次数分布">
            {studentPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={studentPieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, value }): string => `${name}: ${value}`}
                    dataKey="value"
                  >
                    {studentPieData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Empty description="暂无数据" />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="学生学习进度">
            <Table
              dataSource={stats.studentProgress || []}
              columns={progressColumns}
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
