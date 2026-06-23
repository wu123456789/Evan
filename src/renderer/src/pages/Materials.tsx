import { useEffect, useState } from 'react'
import {
  Card, Table, Button, Modal, Form, Input, Select,
  message, Popconfirm, Space, Tag, Tabs, Typography
} from 'antd'
import {
  PlusOutlined,
  DeleteOutlined,
  InboxOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  FileImageOutlined,
  FilePptOutlined,
  FileExcelOutlined
} from '@ant-design/icons'
import type { Material, Student } from '../types'

const { Text } = Typography

export default function Materials(): React.JSX.Element {
  const [materials, setMaterials] = useState<Material[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async (): Promise<void> => {
    setLoading(true)
    try {
      const [matsData, studentsData] = await Promise.all([
        window.api.materials.getAll(),
        window.api.students.getAll()
      ])
      setMaterials(matsData as Material[])
      setStudents(studentsData as Student[])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getStudentName = (id?: number): string =>
    id ? students.find((s) => s.id === id)?.name || `学生${id}` : '通用'

  const handleAdd = (): void => {
    form.resetFields()
    setModalOpen(true)
  }

  const handleImportFiles = async (): Promise<void> => {
    setUploading(true)
    try {
      const files = await window.api.materials.importFile()
      if (files && files.length > 0) {
        for (const file of files) {
          await window.api.materials.create({
            name: file.originalName,
            file_path: file.storedPath,
            type: getFileType(file.originalName),
            tags: '[]'
          })
        }
        message.success(`成功导入 ${files.length} 个文件`)
        loadData()
      }
    } catch (err) {
      console.error(err)
      message.error('导入失败')
    } finally {
      setUploading(false)
    }
  }

  const getFileType = (name: string): string => {
    const ext = name.split('.').pop()?.toLowerCase()
    const typeMap: Record<string, string> = {
      pdf: '课件',
      doc: '课件',
      docx: '课件',
      ppt: '课件',
      pptx: '课件',
      xls: '习题',
      xlsx: '习题',
      txt: '课件',
      png: '图片',
      jpg: '图片',
      jpeg: '图片'
    }
    return typeMap[ext || ''] || '其他'
  }

  const handleSaveManual = async (): Promise<void> => {
    const values = await form.validateFields()
    await window.api.materials.create({
      name: values.name,
      type: values.type || '',
      subject: values.subject || '',
      student_id: values.student_id,
      tags: '[]'
    })
    message.success('资料已添加')
    setModalOpen(false)
    loadData()
  }

  const handleDelete = async (id: number): Promise<void> => {
    await window.api.materials.delete(id)
    message.success('已删除')
    loadData()
  }

  const getFileIcon = (name: string): React.ReactNode => {
    const ext = name.split('.').pop()?.toLowerCase()
    if (ext === 'pdf') return <FilePdfOutlined style={{ color: '#ff4d4f' }} />
    if (['doc', 'docx', 'txt'].includes(ext || ''))
      return <FileTextOutlined style={{ color: '#1677ff' }} />
    if (['ppt', 'pptx'].includes(ext || ''))
      return <FilePptOutlined style={{ color: '#fa8c16' }} />
    if (['xls', 'xlsx'].includes(ext || ''))
      return <FileExcelOutlined style={{ color: '#52c41a' }} />
    if (['png', 'jpg', 'jpeg'].includes(ext || ''))
      return <FileImageOutlined style={{ color: '#722ed1' }} />
    return <FileTextOutlined />
  }

  const recursiveMaterials = materials.map((m) => ({
    ...m,
    student_name: getStudentName(m.student_id)
  }))

  const columns = [
    {
      title: '文件名',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => (
        <Space>
          {getFileIcon(name)}
          <Text>{name}</Text>
        </Space>
      )
    },
    {
      title: '关联学生',
      dataIndex: 'student_name',
      key: 'student_name',
      width: 100
    },
    {
      title: '学科',
      dataIndex: 'subject',
      key: 'subject',
      width: 80,
      render: (v: string) => v || '-'
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (v: string) => v ? <Tag>{v}</Tag> : '-'
    },
    {
      title: '添加时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 160,
      render: (v: string) => v || '-'
    },
    {
      title: '操作',
      key: 'actions',
      width: 80,
      render: (_: unknown, record: Material) => (
        <Popconfirm title="确定删除？" onConfirm={() => record.id && handleDelete(record.id)}>
          <Button size="small" danger icon={<DeleteOutlined />}>
            删除
          </Button>
        </Popconfirm>
      )
    }
  ]

  const fileTypeMap: Record<string, Material[]> = {}
  recursiveMaterials.forEach((m) => {
    const type = m.type || '未分类'
    if (!fileTypeMap[type]) fileTypeMap[type] = []
    fileTypeMap[type].push(m)
  })

  const tabItems = [
    {
      key: 'all',
      label: `全部（${materials.length}）`,
      children: (
        <Table
          dataSource={recursiveMaterials}
          columns={columns}
          rowKey="id"
          loading={loading}
          size="middle"
          pagination={{ pageSize: 15 }}
        />
      )
    },
    ...Object.entries(fileTypeMap).map(([type, mats]) => ({
      key: type,
      label: `${type}（${mats.length}）`,
      children: (
        <Table
          dataSource={mats}
          columns={columns}
          rowKey="id"
          loading={loading}
          size="middle"
          pagination={{ pageSize: 15 }}
        />
      )
    }))
  ]

  return (
    <div>
      <Card
        title={`资料管理（共 ${materials.length} 份）`}
        extra={
          <Space>
            <Button
              icon={<InboxOutlined />}
              onClick={handleImportFiles}
              loading={uploading}
            >
              导入文件
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              手动添加
            </Button>
          </Space>
        }
      >
        <Tabs items={tabItems} />
      </Card>

      <Modal
        title="添加资料记录"
        open={modalOpen}
        onOk={handleSaveManual}
        onCancel={() => setModalOpen(false)}
        width={450}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="资料名称" rules={[{ required: true }]}>
            <Input placeholder="如：二次函数练习卷" />
          </Form.Item>
          <Form.Item name="student_id" label="关联学生">
            <Select
              allowClear
              placeholder="选择学生（可空）"
              options={students.map((s) => ({ label: s.name, value: s.id }))}
            />
          </Form.Item>
          <Form.Item name="subject" label="学科">
            <Input placeholder="如：数学" />
          </Form.Item>
          <Form.Item name="type" label="资料类型">
            <Select
              allowClear
              options={[
                { label: '课件', value: '课件' },
                { label: '习题', value: '习题' },
                { label: '试卷', value: '试卷' },
                { label: '其他', value: '其他' }
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
