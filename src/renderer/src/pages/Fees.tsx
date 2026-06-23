import { useEffect, useState, useMemo } from 'react'
import {
  Card, Table, Button, Modal, Form, Select, InputNumber, DatePicker,
  message, Popconfirm, Space, Tag, Statistic, Row, Col, Tabs, Input
} from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { Fee, Student } from '../types'

export default function Fees(): React.JSX.Element {
  const [fees, setFees] = useState<Fee[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingFee, setEditingFee] = useState<Fee | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async (): Promise<void> => {
    setLoading(true)
    try {
      const [feesData, studentsData] = await Promise.all([
        window.api.fees.getAll(),
        window.api.students.getAll()
      ])
      setFees(feesData as Fee[])
      setStudents(studentsData as Student[])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getStudentName = (id: number): string =>
    students.find((s) => s.id === id)?.name || `学生${id}`

  const getStudentRate = (id: number): number =>
    students.find((s) => s.id === id)?.hourly_rate || 0

  const recursiveFees = fees.map((f) => ({
    ...f,
    student_name: getStudentName(f.student_id)
  }))

  const stats = useMemo(() => {
    const total = fees.reduce((sum, f) => sum + (f.amount || 0), 0)
    const paid = fees.filter((f) => f.status === 'paid').reduce((sum, f) => sum + (f.amount || 0), 0)
    const unpaid = fees.filter((f) => f.status === 'unpaid').reduce((sum, f) => sum + (f.amount || 0), 0)
    const thisMonth = fees
      .filter((f) => f.date?.startsWith(dayjs().format('YYYY-MM')))
      .reduce((sum, f) => sum + (f.amount || 0), 0)
    return { total, paid, unpaid, thisMonth }
  }, [fees])

  const handleAdd = (): void => {
    setEditingFee(null)
    form.resetFields()
    form.setFieldValue('date', dayjs())
    form.setFieldValue('status', 'unpaid')
    setModalOpen(true)
  }

  const handleEdit = (fee: Fee): void => {
    setEditingFee(fee)
    form.setFieldsValue({
      ...fee,
      date: dayjs(fee.date),
      paid_date: fee.paid_date ? dayjs(fee.paid_date) : undefined
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: number): Promise<void> => {
    await window.api.fees.delete(id)
    message.success('已删除')
    loadData()
  }

  const handleStudentChange = (studentId: number): void => {
    const rate = getStudentRate(studentId)
    if (rate) form.setFieldValue('rate', rate)
    const hours = form.getFieldValue('hours')
    if (hours && rate) {
      form.setFieldValue('amount', hours * rate)
    }
  }

  const handleHoursChange = (hours: number | null): void => {
    const rate = form.getFieldValue('rate')
    if (hours && rate) {
      form.setFieldValue('amount', hours * rate)
    }
  }

  const handleRateChange = (rate: number | null): void => {
    const hours = form.getFieldValue('hours')
    if (hours && rate) {
      form.setFieldValue('amount', hours * rate)
    }
  }

  const handleToggleStatus = async (fee: Fee): Promise<void> => {
    const newStatus = fee.status === 'paid' ? 'unpaid' : 'paid'
    await window.api.fees.update(fee.id!, {
      ...fee,
      status: newStatus,
      paid_date: newStatus === 'paid' ? dayjs().format('YYYY-MM-DD') : undefined
    })
    message.success(newStatus === 'paid' ? '已标记为已收' : '已标记为未收')
    loadData()
  }

  const handleSubmit = async (): Promise<void> => {
    const values = await form.validateFields()
    const data = {
      student_id: values.student_id,
      date: values.date.format('YYYY-MM-DD'),
      hours: values.hours,
      rate: values.rate,
      amount: values.amount,
      status: values.status || 'unpaid',
      paid_date: values.paid_date ? values.paid_date.format('YYYY-MM-DD') : undefined,
      notes: values.notes || ''
    }

    if (editingFee?.id) {
      await window.api.fees.update(editingFee.id, data)
      message.success('更新成功')
    } else {
      await window.api.fees.create(data)
      message.success('记录成功')
    }
    setModalOpen(false)
    loadData()
  }

  const columns = [
    { title: '日期', dataIndex: 'date', key: 'date', width: 110 },
    { title: '学生', dataIndex: 'student_name', key: 'student_name', width: 80 },
    {
      title: '课时',
      dataIndex: 'hours',
      key: 'hours',
      width: 70,
      render: (v: number) => `${v}h`
    },
    {
      title: '单价',
      dataIndex: 'rate',
      key: 'rate',
      width: 70,
      render: (v: number) => `¥${v}/h`
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 80,
      render: (v: number) => <span style={{ fontWeight: 600 }}>¥{v.toFixed(0)}</span>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status: string, record: Fee) => (
        <Tag
          color={status === 'paid' ? 'green' : 'red'}
          style={{ cursor: 'pointer' }}
          onClick={() => handleToggleStatus(record)}
        >
          {status === 'paid' ? '已收' : '未收'}
        </Tag>
      )
    },
    { title: '备注', dataIndex: 'notes', key: 'notes', ellipsis: true },
    {
      title: '操作',
      key: 'actions',
      width: 150,
      render: (_: unknown, record: Fee) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确定删除？" onConfirm={() => record.id && handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  const tabItems = [
    {
      key: 'all',
      label: '全部',
      children: (
        <Table
          dataSource={recursiveFees}
          columns={columns}
          rowKey="id"
          loading={loading}
          size="middle"
          scroll={{ x: 750 }}
          pagination={{ pageSize: 15 }}
        />
      )
    },
    {
      key: 'unpaid',
      label: `待收（${fees.filter((f) => f.status === 'unpaid').length}）`,
      children: (
        <Table
          dataSource={recursiveFees.filter((f) => f.status === 'unpaid')}
          columns={columns}
          rowKey="id"
          loading={loading}
          size="middle"
          scroll={{ x: 750 }}
          pagination={{ pageSize: 15 }}
        />
      )
    }
  ]

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="总金额" value={stats.total} precision={0} suffix="元" />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="已收" value={stats.paid} precision={0} suffix="元" valueStyle={{ color: '#3f8600' }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="待收" value={stats.unpaid} precision={0} suffix="元" valueStyle={{ color: '#cf1322' }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card>
            <Statistic title="本月" value={stats.thisMonth} precision={0} suffix="元" />
          </Card>
        </Col>
      </Row>

      <Card
        title={`费用记录（共 ${fees.length} 条）`}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加记录
          </Button>
        }
      >
        <Tabs items={tabItems} />
      </Card>

      <Modal
        title={editingFee ? '编辑费用记录' : '添加费用记录'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="student_id" label="学生" rules={[{ required: true }]}>
            <Select
              showSearch
              filterOption={(input, option) =>
                (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
              }
              options={students.map((s) => ({
                label: `${s.name}${s.hourly_rate ? ` (¥${s.hourly_rate}/h)` : ''}`,
                value: s.id
              }))}
              onChange={handleStudentChange}
            />
          </Form.Item>
          <Form.Item name="date" label="日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="hours" label="课时(小时)" rules={[{ required: true }]}>
                <InputNumber min={0.5} max={8} step={0.5} style={{ width: '100%' }} onChange={handleHoursChange} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="rate" label="单价(元/小时)" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} onChange={handleRateChange} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="amount" label="金额(元)" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} disabled />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="status" label="状态">
            <Select
              options={[
                { label: '未收', value: 'unpaid' },
                { label: '已收', value: 'paid' }
              ]}
            />
          </Form.Item>
          <Form.Item name="notes" label="备注">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
