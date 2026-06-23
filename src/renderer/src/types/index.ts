export interface Student {
  id?: number
  name: string
  gender?: string
  grade?: string
  school?: string
  parent_contact?: string
  learning_goals?: string
  notes?: string
  hourly_rate?: number
  created_at?: string
  updated_at?: string
}

export interface Course {
  id?: number
  student_id: number
  student_name?: string
  subject: string
  date: string
  start_time: string
  end_time: string
  topic?: string
  notes?: string
  status?: 'scheduled' | 'completed' | 'cancelled'
  is_recurring?: number
  recurring_rule?: string
  created_at?: string
}

export interface LearningRecord {
  id?: number
  student_id: number
  student_name?: string
  course_id?: number
  date: string
  subject: string
  content?: string
  mastery?: string
  student_mood?: string
  next_plan?: string
  attachments?: string
  created_at?: string
}

export interface Material {
  id?: number
  student_id?: number
  student_name?: string
  subject?: string
  type?: string
  name: string
  file_path?: string
  tags?: string
  created_at?: string
}

export interface Fee {
  id?: number
  student_id: number
  student_name?: string
  course_id?: number
  date: string
  hours: number
  rate: number
  amount: number
  status?: 'paid' | 'unpaid'
  paid_date?: string
  notes?: string
  created_at?: string
}

export interface DashboardStats {
  totalStudents: number
  totalCourses: number
  totalFees: number
  totalPaid: number
  totalUnpaid: number
  monthlyCourses: { month: string; count: number }[]
  monthlyIncome: { month: string; amount: number }[]
  studentCourseCount: { id: number; name: string; count: number }[]
  studentProgress: { id: number; name: string; subject: string; date: string; mastery: string }[]
}
