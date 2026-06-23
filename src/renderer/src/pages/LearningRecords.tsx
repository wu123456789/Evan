import { useEffect, useState } from 'react'
import {
  Card, Table, Button, Modal, Form, Input, Select, DatePicker, message, Popconfirm,
  Space, Tag, Typography, Tabs
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { LearningRecord, Student } from '../types'

const { Text, Paragraph } = Typography

export default function LearningRecords(): React.JSX.Element {
  const [records, setRecords] = useState<LearningRecord[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<LearningRecord | null>(null)
  const [form] = Form.useForm()
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async (): Promise<void> => {
    setLoading(true)
    try {
      const [recordsData, studentsData] = await Promise.all([
        window.api.learningRecords.getAll(),
        window.api.students.getAll()
      ])
      setRecords(recordsData as LearningRecord[])
      setStudents(studentsData as Student[])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getStudentName = (id: number): string =>
    students.find((s) => s.id === id)?.name || `学生${id}`

  const recursiveRecords = records.map((r) => ({
    ...r,
    student_name: getStudentName(r.student_id)
  }))

  const handleAdd = (): void => {
    setEditingRecord(null)
    form.resetFields()
    form.setFieldValue('date', dayjs())
    setModalOpen(true)
  }

  const handleEdit = (record: LearningRecord): void => {
    setEditingRecord(record)
    form.setFieldsValue({
      ...record,
      date: dayjs(record.date)
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: number): Promise<void> => {
    await window.api.learningRecords.delete(id)
    message.success('已删除')
    loadData()
  }

  const handleSubmit = async (): Promise<void> => {
    const values = await form.validateFields()
    const data = {
      student_id: values.student_id,
      date: values.date.format('YYYY-MM-DD'),
      subject: values.subject,
      content: values.content || '',
      mastery: values.mastery || '',
      student_mood: values.student_mood || '',
      next_plan: values.next_plan || '',
      attachments: editingRecord?.attachments || '[]'
    }

    if (editingRecord?.id) {
      await window.api.learningRecords.update(editingRecord.id, data)
      message.success('更新成功')
    } else {
      await window.api.learningRecords.create(data)
      message.success('记录成功')
    }
    setModalOpen(false)
    loadData()
  }

  const columns = [
    { title: '日期', dataIndex: 'date', key: 'date', width: 110 },
    { title: '学生', dataIndex: 'student_name', key: 'student_name', width: 80 },
    { title: '学科', dataIndex: 'subject', key: 'subject', width: 80 },
    {
      title: '掌握情况',
      dataIndex: 'mastery',
      key: 'mastery',
      width: 120,
      render: (v: string) => {
        const map: Record<string, { color: string; text: string }> = {
          '优秀': { color: 'green', text: '优秀' },
          '良好': { color: 'cyan', text: '良好' },
          '一般': { color: 'orange', text: '一般' },
          '较差': { color: 'red', text: '较差' }
        }
        const info = map[v]
        return info ? <Tag color={info.color}>{info.text}</Tag> : v || '-'
      }
    },
    {
      title: '学生状态',
      dataIndex: 'student_mood',
      key: 'student_mood',
      width: 100,
      render: (v: string) => {
        const map: Record<string, string> = {
          '积极': '😊 积极',
          '一般': '😐 一般',
          '消极': '😞 消极'
        }
        return v ? (map[v] || v) : '-'
      }
    },
    {
      title: '上课内容',
      dataIndex: 'content',
      key: 'content',
      ellipsis: true,
      render: (v: string) => v || '-'
    },
    {
      title: '下节计划',
      dataIndex: 'next_plan',
      key: 'next_plan',
      ellipsis: true,
      render: (v: string) => v || '-'
    },
    {
      title: '操作',
      key: 'actions',
      width: 150,
      render: (_: unknown, record: LearningRecord) => (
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
          dataSource={recursiveRecords}
          columns={columns}
          rowKey="id"
          loading={loading}
          size="middle"
          scroll={{ x: 900 }}
          pagination={{ pageSize: 15 }}
          expandable={{
            expandedRowRender: (record: LearningRecord) => (
              <div style={{ padding: 8 }}>
                <Space direction="vertical">
                  {record.content && (
                    <div>
                      <Text strong>教学内容：</Text>
                      <Paragraph style={{ marginBottom: 4 }}>{record.content}</Paragraph>
                    </div>
                  )}
                  {record.next_plan && (
                    <div>
                      <Text strong>下节课计划：</Text>
                      <Paragraph style={{ marginBottom: 0 }}>{record.next_plan}</Paragraph>
                    </div>
                  )}
                </Space>
              </div>
            )
          }}
        />
      )
    },
    ...students
      .filter((s) => records.some((r) => r.student_id === s.id))
      .map((s) => ({
        key: `student-${s.id}`,
        label: `${s.name}（${records.filter((r) => r.student_id === s.id).length}）`,
        children: (
          <Table
            dataSource={recursiveRecords.filter((r) => r.student_id === s.id)}
            columns={columns}
            rowKey="id"
            loading={loading}
            size="middle"
            scroll={{ x: 900 }}
            pagination={{ pageSize: 10 }}
          />
        )
      }))
  ]

  return (
    <div>
      <Card
        title={`学习记录（共 ${records.length} 条）`}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加记录
          </Button>
        }
      >
        <Tabs
          items={tabItems}
          activeKey={activeTab}
          onChange={setActiveTab}
        />
      </Card>

      <Modal
        title={editingRecord ? '编辑学习记录' : '添加学习记录'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="student_id" label="学生" rules={[{ required: true }]}>
            <Select
              showSearch
              filterOption={(input, option) =>
                (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
              }
              options={students.map((s) => ({ label: s.name, value: s.id }))}
            />
          </Form.Item>
          <Form.Item name="date" label="日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="subject" label="学科" rules={[{ required: true }]}>
            <Input placeholder="如：数学" />
          </Form.Item>
          <Form.Item name="content" label="上课内容/教学主题">
            <Input.TextArea rows={3} placeholder="本节课的主要教学内容" />
          </Form.Item>
          <Form.Item name="mastery" label="学生掌握情况">
            <Select
              options={[
                { label: '优秀 - 完全掌握', value: '优秀' },
                { label: '良好 - 大部分掌握', value: '良好' },
                { label: '一般 - 部分掌握', value: '一般' },
                { label: '较差 - 需要加强', value: '较差' }
              ]}
            />
          </Form.Item>
          <Form.Item name="student_mood" label="学生状态/情绪">
            <Select
              options={[
                { label: '😊 积极', value: '积极' },
                { label: '😐 一般', value: '一般' },
                { label: '😞 消极', value: '消极' }
              ]}
            />
          </Form.Item>
          <Form.Item name="next_plan" label="下节课计划">
            <Input.TextArea rows={2} placeholder="下节课的计划内容" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
