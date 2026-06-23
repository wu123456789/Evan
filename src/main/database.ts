import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'

let db: Database.Database

export function getDatabase(): Database.Database {
  if (!db) {
    const userDataPath = app.getPath('userData')
    const dbDir = join(userDataPath, 'data')
    if (!existsSync(dbDir)) {
      mkdirSync(dbDir, { recursive: true })
    }
    const dbPath = join(dbDir, 'tutor-manager.db')
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    initTables()
  }
  return db
}

function initTables(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      gender TEXT DEFAULT '',
      grade TEXT DEFAULT '',
      school TEXT DEFAULT '',
      parent_contact TEXT DEFAULT '',
      learning_goals TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      hourly_rate REAL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now','localtime')),
      updated_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      subject TEXT NOT NULL,
      date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      topic TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      status TEXT DEFAULT 'scheduled',
      is_recurring INTEGER DEFAULT 0,
      recurring_rule TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS learning_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      course_id INTEGER,
      date TEXT NOT NULL,
      subject TEXT NOT NULL,
      content TEXT DEFAULT '',
      mastery TEXT DEFAULT '',
      student_mood TEXT DEFAULT '',
      next_plan TEXT DEFAULT '',
      attachments TEXT DEFAULT '[]',
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER,
      subject TEXT DEFAULT '',
      type TEXT DEFAULT '',
      name TEXT NOT NULL,
      file_path TEXT DEFAULT '',
      tags TEXT DEFAULT '[]',
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS fees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      course_id INTEGER,
      date TEXT NOT NULL,
      hours REAL NOT NULL DEFAULT 0,
      rate REAL NOT NULL DEFAULT 0,
      amount REAL NOT NULL DEFAULT 0,
      status TEXT DEFAULT 'unpaid',
      paid_date TEXT,
      notes TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now','localtime')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );
  `)
}

// ========== Student CRUD ==========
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

export function getAllStudents(): Student[] {
  const db = getDatabase()
  return db.prepare('SELECT * FROM students ORDER BY created_at DESC').all() as Student[]
}

export function getStudentById(id: number): Student | undefined {
  const db = getDatabase()
  return db.prepare('SELECT * FROM students WHERE id = ?').get(id) as Student | undefined
}

export function createStudent(student: Student): Student {
  const db = getDatabase()
  const stmt = db.prepare(`
    INSERT INTO students (name, gender, grade, school, parent_contact, learning_goals, notes, hourly_rate)
    VALUES (@name, @gender, @grade, @school, @parent_contact, @learning_goals, @notes, @hourly_rate)
  `)
  const result = stmt.run(student)
  return getStudentById(result.lastInsertRowid as number) as Student
}

export function updateStudent(id: number, student: Partial<Student>): Student | undefined {
  const db = getDatabase()
  const fields = Object.keys(student)
    .filter((k) => k !== 'id')
    .map((k) => `${k} = @${k}`)
    .join(', ')
  if (!fields) return getStudentById(id)
  db.prepare(`UPDATE students SET ${fields}, updated_at = datetime('now','localtime') WHERE id = ?`).run({
    ...student,
    id
  })
  return getStudentById(id)
}

export function deleteStudent(id: number): boolean {
  const db = getDatabase()
  return db.prepare('DELETE FROM students WHERE id = ?').run(id).changes > 0
}

// ========== Course CRUD ==========
export interface Course {
  id?: number
  student_id: number
  subject: string
  date: string
  start_time: string
  end_time: string
  topic?: string
  notes?: string
  status?: string
  is_recurring?: number
  recurring_rule?: string
  created_at?: string
}

export function getAllCourses(): Course[] {
  const db = getDatabase()
  return db.prepare('SELECT * FROM courses ORDER BY date DESC, start_time DESC').all() as Course[]
}

export function getCoursesByDateRange(startDate: string, endDate: string): Course[] {
  const db = getDatabase()
  return db
    .prepare('SELECT * FROM courses WHERE date >= ? AND date <= ? ORDER BY date, start_time')
    .all(startDate, endDate) as Course[]
}

export function getCoursesByStudentId(studentId: number): Course[] {
  const db = getDatabase()
  return db
    .prepare('SELECT * FROM courses WHERE student_id = ? ORDER BY date DESC, start_time DESC')
    .all(studentId) as Course[]
}

export function createCourse(course: Course): Course {
  const db = getDatabase()
  const stmt = db.prepare(`
    INSERT INTO courses (student_id, subject, date, start_time, end_time, topic, notes, status, is_recurring, recurring_rule)
    VALUES (@student_id, @subject, @date, @start_time, @end_time, @topic, @notes, @status, @is_recurring, @recurring_rule)
  `)
  const result = stmt.run(course)
  return db.prepare('SELECT * FROM courses WHERE id = ?').get(result.lastInsertRowid) as Course
}

export function updateCourse(id: number, course: Partial<Course>): Course | undefined {
  const db = getDatabase()
  const fields = Object.keys(course)
    .filter((k) => k !== 'id')
    .map((k) => `${k} = @${k}`)
    .join(', ')
  if (!fields) return db.prepare('SELECT * FROM courses WHERE id = ?').get(id) as Course
  db.prepare(`UPDATE courses SET ${fields} WHERE id = ?`).run({ ...course, id })
  return db.prepare('SELECT * FROM courses WHERE id = ?').get(id) as Course
}

export function deleteCourse(id: number): boolean {
  const db = getDatabase()
  return db.prepare('DELETE FROM courses WHERE id = ?').run(id).changes > 0
}

// ========== Learning Record CRUD ==========
export interface LearningRecord {
  id?: number
  student_id: number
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

export function getLearningRecordsByStudentId(studentId: number): LearningRecord[] {
  const db = getDatabase()
  return db
    .prepare('SELECT * FROM learning_records WHERE student_id = ? ORDER BY date DESC')
    .all(studentId) as LearningRecord[]
}

export function getAllLearningRecords(): LearningRecord[] {
  const db = getDatabase()
  return db.prepare('SELECT * FROM learning_records ORDER BY date DESC').all() as LearningRecord[]
}

export function createLearningRecord(record: LearningRecord): LearningRecord {
  const db = getDatabase()
  const stmt = db.prepare(`
    INSERT INTO learning_records (student_id, course_id, date, subject, content, mastery, student_mood, next_plan, attachments)
    VALUES (@student_id, @course_id, @date, @subject, @content, @mastery, @student_mood, @next_plan, @attachments)
  `)
  const result = stmt.run(record)
  return db.prepare('SELECT * FROM learning_records WHERE id = ?').get(result.lastInsertRowid) as LearningRecord
}

export function updateLearningRecord(id: number, record: Partial<LearningRecord>): LearningRecord | undefined {
  const db = getDatabase()
  const fields = Object.keys(record)
    .filter((k) => k !== 'id')
    .map((k) => `${k} = @${k}`)
    .join(', ')
  if (!fields) return db.prepare('SELECT * FROM learning_records WHERE id = ?').get(id) as LearningRecord
  db.prepare(`UPDATE learning_records SET ${fields} WHERE id = ?`).run({ ...record, id })
  return db.prepare('SELECT * FROM learning_records WHERE id = ?').get(id) as LearningRecord
}

export function deleteLearningRecord(id: number): boolean {
  const db = getDatabase()
  return db.prepare('DELETE FROM learning_records WHERE id = ?').run(id).changes > 0
}

// ========== Material CRUD ==========
export interface Material {
  id?: number
  student_id?: number
  subject?: string
  type?: string
  name: string
  file_path?: string
  tags?: string
  created_at?: string
}

export function getAllMaterials(): Material[] {
  const db = getDatabase()
  return db.prepare('SELECT * FROM materials ORDER BY created_at DESC').all() as Material[]
}

export function createMaterial(material: Material): Material {
  const db = getDatabase()
  const stmt = db.prepare(`
    INSERT INTO materials (student_id, subject, type, name, file_path, tags)
    VALUES (@student_id, @subject, @type, @name, @file_path, @tags)
  `)
  const result = stmt.run(material)
  return db.prepare('SELECT * FROM materials WHERE id = ?').get(result.lastInsertRowid) as Material
}

export function deleteMaterial(id: number): boolean {
  const db = getDatabase()
  return db.prepare('DELETE FROM materials WHERE id = ?').run(id).changes > 0
}

// ========== Fee CRUD ==========
export interface Fee {
  id?: number
  student_id: number
  course_id?: number
  date: string
  hours: number
  rate: number
  amount: number
  status?: string
  paid_date?: string
  notes?: string
  created_at?: string
}

export function getAllFees(): Fee[] {
  const db = getDatabase()
  return db.prepare('SELECT * FROM fees ORDER BY date DESC').all() as Fee[]
}

export function getFeesByStudentId(studentId: number): Fee[] {
  const db = getDatabase()
  return db
    .prepare('SELECT * FROM fees WHERE student_id = ? ORDER BY date DESC')
    .all(studentId) as Fee[]
}

export function createFee(fee: Fee): Fee {
  const db = getDatabase()
  const stmt = db.prepare(`
    INSERT INTO fees (student_id, course_id, date, hours, rate, amount, status, paid_date, notes)
    VALUES (@student_id, @course_id, @date, @hours, @rate, @amount, @status, @paid_date, @notes)
  `)
  const result = stmt.run(fee)
  return db.prepare('SELECT * FROM fees WHERE id = ?').get(result.lastInsertRowid) as Fee
}

export function updateFee(id: number, fee: Partial<Fee>): Fee | undefined {
  const db = getDatabase()
  const fields = Object.keys(fee)
    .filter((k) => k !== 'id')
    .map((k) => `${k} = @${k}`)
    .join(', ')
  if (!fields) return db.prepare('SELECT * FROM fees WHERE id = ?').get(id) as Fee
  db.prepare(`UPDATE fees SET ${fields} WHERE id = ?`).run({ ...fee, id })
  return db.prepare('SELECT * FROM fees WHERE id = ?').get(id) as Fee
}

export function deleteFee(id: number): boolean {
  const db = getDatabase()
  return db.prepare('DELETE FROM fees WHERE id = ?').run(id).changes > 0
}

// ========== Statistics ==========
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

export function getDashboardStats(): DashboardStats {
  const db = getDatabase()

  const totalStudents = (
    db.prepare('SELECT COUNT(*) as count FROM students').get() as { count: number }
  ).count

  const totalCourses = (
    db.prepare('SELECT COUNT(*) as count FROM courses').get() as { count: number }
  ).count

  const totalFees = (
    db.prepare('SELECT COALESCE(SUM(amount),0) as total FROM fees').get() as { total: number }
  ).total

  const totalPaid = (
    db.prepare("SELECT COALESCE(SUM(amount),0) as total FROM fees WHERE status='paid'").get() as {
      total: number
    }
  ).total

  const totalUnpaid = (
    db.prepare("SELECT COALESCE(SUM(amount),0) as total FROM fees WHERE status='unpaid'").get() as {
      total: number
    }
  ).total

  const monthlyCourses = db
    .prepare(
      `SELECT substr(date,1,7) as month, COUNT(*) as count 
       FROM courses 
       WHERE date >= date('now','-12 months')
       GROUP BY month ORDER BY month`
    )
    .all() as { month: string; count: number }[]

  const monthlyIncome = db
    .prepare(
      `SELECT substr(date,1,7) as month, COALESCE(SUM(amount),0) as amount 
       FROM fees WHERE status='paid' AND date >= date('now','-12 months')
       GROUP BY month ORDER BY month`
    )
    .all() as { month: string; amount: number }[]

  const studentCourseCount = db
    .prepare(
      `SELECT s.id, s.name, COUNT(c.id) as count 
       FROM students s LEFT JOIN courses c ON s.id = c.student_id 
       GROUP BY s.id ORDER BY count DESC`
    )
    .all() as { id: number; name: string; count: number }[]

  const studentProgress = db
    .prepare(
      `SELECT s.id, s.name, lr.subject, lr.date, lr.mastery 
       FROM learning_records lr 
       JOIN students s ON lr.student_id = s.id 
       WHERE lr.id IN (SELECT MAX(id) FROM learning_records GROUP BY student_id)
       ORDER BY lr.date DESC`
    )
    .all() as { id: number; name: string; subject: string; date: string; mastery: string }[]

  return {
    totalStudents,
    totalCourses,
    totalFees,
    totalPaid,
    totalUnpaid,
    monthlyCourses,
    monthlyIncome,
    studentCourseCount,
    studentProgress
  }
}
