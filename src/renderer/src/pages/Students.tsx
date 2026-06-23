import { useEffect, useState } from 'react'
import {
  Card, Table, Button, Modal, Form, Input, Select, InputNumber,
  message, Popconfirm, Tag, Space, Typography, Tabs
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { Student } from '../types'

const { Text } = Typography

export default function Students(): React.JSX.Element {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<Student | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadStudents()
  }, [])

  const loadStudents = async (): Promise<void> => {
    setLoading(true)
    try {
      const data = await window.api.students.getAll()
      setStudents(data as Student[])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = (): void => {
    setEditingStudent(null)
    form.resetFields()
    setModalOpen(true)
  }

  const handleEdit = (student: Student): void => {
    setEditingStudent(student)
    form.setFieldsValue(student)
    setModalOpen(true)
  }

  const handleDelete = async (id: number): Promise<void> => {
    await window.api.students.delete(id)
    message.success('已删除')
    loadStudents()
  }

  const handleSubmit = async (): Promise<void> => {
    const values = await form.validateFields()
    if (editingStudent?.id) {
      await window.api.students.update(editingStudent.id, values)
      message.success('更新成功')
    } else {
      await window.api.students.create(values)
      message.success('添加成功')
    }
    setModalOpen(false)
    loadStudents()
  }

  const groupByGrade = (): Record<string, Student[]> => {
    const groups: Record<string, Student[]> = {}
    students.forEach((s) => {
      const key = s.grade || '未分类'
      if (!groups[key]) groups[key] = []
      groups[key].push(s)
    })
    return groups
  }

  const columns = [
    { title: '姓名', dataIndex: 'name', key: 'name', width: 100 },
    { title: '性别', dataIndex: 'gender', key: 'gender', width: 60 },
    { title: '年级', dataIndex: 'grade', key: 'grade', width: 80 },
    { title: '学校', dataIndex: 'school', key: 'school', width: 120 },
    { title: '联系方式', dataIndex: 'parent_contact', key: 'parent_contact', width: 130 },
    {
      title: '课时费(元/小时)',
      dataIndex: 'hourly_rate',
      key: 'hourly_rate',
      width: 100,
      render: (v: number) => (v ? `¥${v}` : '-')
    },
    { title: '学习目标', dataIndex: 'learning_goals', key: 'learning_goals', ellipsis: true },
    {
      title: '操作',
      key: 'actions',
      width: 150,
      render: (_: unknown, record: Student) => (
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

  const renderStudentTable = (data: Student[]): React.ReactNode => (
    <Table
      dataSource={data}
      columns={columns}
      rowKey="id"
      loading={loading}
      size="middle"
      pagination={false}
      scroll={{ x: 800 }}
      expandable={{
        expandedRowRender: (record) => (
          <div style={{ padding: 8 }}>
            <Text strong>学习特点/备注：</Text>
            <Text>{record.notes || '无'}</Text>
          </div>
        )
      }}
    />
  )

  const gradeGroups = groupByGrade()

  const tabItems = [
    {
      key: 'all',
      label: '全部',
      children: renderStudentTable(students)
    },
    ...Object.entries(gradeGroups).map(([grade, sts]) => ({
      key: grade,
      label: (
        <span>
          {grade} <Tag>{sts.length}</Tag>
        </span>
      ),
      children: renderStudentTable(sts)
    }))
  ]

  return (
    <div>
      <Card
        title={`学生管理（共 ${students.length} 人）`}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加学生
          </Button>
        }
      >
        <Tabs items={tabItems} />
      </Card>

      <Modal
        title={editingStudent ? '编辑学生' : '添加学生'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input placeholder="学生姓名" />
          </Form.Item>
          <Form.Item name="gender" label="性别">
            <Select
              options={[
                { label: '男', value: '男' },
                { label: '女', value: '女' }
              ]}
            />
          </Form.Item>
          <Form.Item name="grade" label="年级">
            <Select
              placeholder="选择年级"
              options={[
                '小学一年级', '小学二年级', '小学三年级', '小学四年级', '小学五年级', '小学六年级',
                '初一', '初二', '初三',
                '高一', '高二', '高三',
                '大一', '大二', '大三', '大四'
              ].map((g) => ({ label: g, value: g }))}
            />
          </Form.Item>
          <Form.Item name="school" label="学校">
            <Input placeholder="所在学校" />
          </Form.Item>
          <Form.Item name="parent_contact" label="联系方式">
            <Input placeholder="家长电话等" />
          </Form.Item>
          <Form.Item name="hourly_rate" label="课时费(元/小时)">
            <InputNumber min={0} precision={0} style={{ width: '100%' }} placeholder="每小时的收费标准" />
          </Form.Item>
          <Form.Item name="learning_goals" label="学习目标">
            <Input.TextArea rows={2} placeholder="如：提高数学成绩至90分以上" />
          </Form.Item>
          <Form.Item name="notes" label="学习特点/备注">
            <Input.TextArea rows={3} placeholder="学生的学习特点、个性、注意事项等" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
