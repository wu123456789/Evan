import { useEffect, useState } from 'react'
import { Calendar, Badge, Modal, Form, Input, Select, TimePicker, Button, Card, message, Popconfirm, Tag, Row, Col, List } from 'antd'
import { PlusOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons'
import dayjs, { Dayjs } from 'dayjs'
import type { Course, Student } from '../types'
import 'dayjs/locale/zh-cn'

dayjs.locale('zh-cn')

export default function Schedule(): React.JSX.Element {
  const [courses, setCourses] = useState<Course[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [form] = Form.useForm()
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async (): Promise<void> => {
    try {
      const [coursesData, studentsData] = await Promise.all([
        window.api.courses.getAll(),
        window.api.students.getAll()
      ])
      setCourses(coursesData as Course[])
      setStudents(studentsData as Student[])
    } catch (err) {
      console.error(err)
    } finally {
      // loaded
    }
  }

  const dateCellRender = (date: Dayjs): React.ReactNode => {
    const dateStr = date.format('YYYY-MM-DD')
    const dayCourses = courses.filter((c) => c.date === dateStr)
    return (
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {dayCourses.map((course) => (
          <li key={course.id}>
            <Badge
              status={course.status === 'completed' ? 'success' : course.status === 'cancelled' ? 'error' : 'processing'}
              text={
                <span style={{ fontSize: 12 }}>
                  {course.start_time?.slice(0, 5)} {getStudentName(course.student_id)}-{course.subject}
                </span>
              }
            />
          </li>
        ))}
      </ul>
    )
  }

  const getStudentName = (id: number): string => {
    return students.find((s) => s.id === id)?.name || `学生${id}`
  }

  const onDateSelect = (date: Dayjs): void => {
    setSelectedDate(date.format('YYYY-MM-DD'))
  }

  const handleAddCourse = (): void => {
    setEditingCourse(null)
    form.resetFields()
    if (selectedDate) form.setFieldValue('date', dayjs(selectedDate))
    setModalOpen(true)
  }

  const handleEditCourse = (course: Course): void => {
    setEditingCourse(course)
    form.setFieldsValue({
      student_id: course.student_id,
      subject: course.subject,
      date: dayjs(course.date),
      start_time: dayjs(course.start_time, 'HH:mm'),
      end_time: dayjs(course.end_time, 'HH:mm'),
      topic: course.topic,
      notes: course.notes
    })
    setModalOpen(true)
  }

  const handleDeleteCourse = async (id: number): Promise<void> => {
    await window.api.courses.delete(id)
    message.success('课程已删除')
    loadData()
  }

  const handleSubmit = async (): Promise<void> => {
    const values = await form.validateFields()
    const data = {
      student_id: values.student_id,
      subject: values.subject,
      date: values.date.format('YYYY-MM-DD'),
      start_time: values.start_time.format('HH:mm'),
      end_time: values.end_time.format('HH:mm'),
      topic: values.topic || '',
      notes: values.notes || '',
      status: 'scheduled',
      is_recurring: 0,
      recurring_rule: ''
    }

    if (editingCourse?.id) {
      await window.api.courses.update(editingCourse.id, data)
      message.success('课程已更新')
    } else {
      await window.api.courses.create(data)
      message.success('课程已创建')
    }
    setModalOpen(false)
    loadData()
  }

  const getDayCourses = (): Course[] => {
    return courses.filter((c) => c.date === selectedDate)
  }

  const statusTag = (status?: string): React.ReactNode => {
    const map: Record<string, { color: string; text: string }> = {
      scheduled: { color: 'blue', text: '已安排' },
      completed: { color: 'green', text: '已完成' },
      cancelled: { color: 'red', text: '已取消' }
    }
    const info = map[status || 'scheduled']
    return <Tag color={info.color}>{info.text}</Tag>
  }

  return (
    <div>
      <Card
        extra={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              type={viewMode === 'calendar' ? 'primary' : 'default'}
              onClick={() => setViewMode('calendar')}
            >
              日历视图
            </Button>
            <Button
              type={viewMode === 'list' ? 'primary' : 'default'}
              onClick={() => setViewMode('list')}
            >
              列表视图
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAddCourse}>
              添加课程
            </Button>
          </div>
        }
      >
        {viewMode === 'calendar' ? (
          <Calendar
            cellRender={dateCellRender}
            onSelect={onDateSelect}
          />
        ) : (
          <List
            dataSource={[...courses].sort((a, b) => a.date.localeCompare(b.date) || a.start_time.localeCompare(b.start_time))}
            renderItem={(course) => (
              <List.Item
                actions={[
                  <Button
                    icon={<EditOutlined />}
                    size="small"
                    onClick={() => handleEditCourse(course)}
                  >
                    编辑
                  </Button>,
                  <Popconfirm
                    title="确定删除？"
                    onConfirm={() => course.id && handleDeleteCourse(course.id)}
                  >
                    <Button icon={<DeleteOutlined />} size="small" danger>
                      删除
                    </Button>
                  </Popconfirm>
                ]}
              >
                <List.Item.Meta
                  title={
                    <span>
                      {statusTag(course.status)}
                      {course.date} {course.start_time?.slice(0, 5)}-{course.end_time?.slice(0, 5)}
                      {' | '}
                      {getStudentName(course.student_id)} - {course.subject}
                    </span>
                  }
                  description={course.topic || course.notes || '无备注'}
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      <Modal
        title={editingCourse ? '编辑课程' : '添加课程'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="student_id" label="学生" rules={[{ required: true, message: '请选择学生' }]}>
            <Select
              showSearch
              filterOption={(input, option) =>
                (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
              }
              options={students.map((s) => ({ label: s.name, value: s.id }))}
              placeholder="请选择学生"
            />
          </Form.Item>
          <Form.Item name="subject" label="学科" rules={[{ required: true, message: '请输入学科' }]}>
            <Input placeholder="如：数学" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="date" label="日期" rules={[{ required: true }]}>
                <Select
                  options={Array.from({ length: 30 }, (_, i) => {
                    const d = dayjs().add(i, 'day')
                    return { label: d.format('MM-DD ddd'), value: d }
                  })}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="start_time" label="开始时间" rules={[{ required: true }]}>
                <TimePicker format="HH:mm" minuteStep={15} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="end_time" label="结束时间" rules={[{ required: true }]}>
                <TimePicker format="HH:mm" minuteStep={15} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="topic" label="课程主题">
            <Input placeholder="本节内容概要" />
          </Form.Item>
          <Form.Item name="notes" label="备注">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {selectedDate && (
        <Card title={`${selectedDate} 课程`} style={{ marginTop: 16 }}>
          {getDayCourses().length === 0 ? (
            <p>当日无课程安排</p>
          ) : (
            <List
              dataSource={getDayCourses()}
              renderItem={(course) => (
                <List.Item
                  actions={[
                    <Button size="small" onClick={() => handleEditCourse(course)}>编辑</Button>,
                    <Popconfirm title="确定删除？" onConfirm={() => course.id && handleDeleteCourse(course.id)}>
                      <Button size="small" danger>删除</Button>
                    </Popconfirm>
                  ]}
                >
                  <List.Item.Meta
                    title={`${course.start_time?.slice(0, 5)}-${course.end_time?.slice(0, 5)} | ${getStudentName(course.student_id)} - ${course.subject}`}
                    description={course.topic || '无备注'}
                  />
                </List.Item>
              )}
            />
          )}
        </Card>
      )}
    </div>
  )
}
