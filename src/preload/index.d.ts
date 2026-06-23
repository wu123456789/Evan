import { ElectronAPI } from '@electron-toolkit/preload'

export interface StudentAPI {
  getAll: () => Promise<unknown[]>
  getById: (id: number) => Promise<unknown>
  create: (data: unknown) => Promise<unknown>
  update: (id: number, data: unknown) => Promise<unknown>
  delete: (id: number) => Promise<boolean>
}

export interface CourseAPI {
  getAll: () => Promise<unknown[]>
  getByDateRange: (start: string, end: string) => Promise<unknown[]>
  getByStudentId: (studentId: number) => Promise<unknown[]>
  create: (data: unknown) => Promise<unknown>
  update: (id: number, data: unknown) => Promise<unknown>
  delete: (id: number) => Promise<boolean>
}

export interface LearningRecordAPI {
  getByStudentId: (studentId: number) => Promise<unknown[]>
  getAll: () => Promise<unknown[]>
  create: (data: unknown) => Promise<unknown>
  update: (id: number, data: unknown) => Promise<unknown>
  delete: (id: number) => Promise<boolean>
}

export interface MaterialAPI {
  getAll: () => Promise<unknown[]>
  create: (data: unknown) => Promise<unknown>
  delete: (id: number) => Promise<boolean>
  importFile: () => Promise<{ originalName: string; storedPath: string }[]>
}

export interface FeeAPI {
  getAll: () => Promise<unknown[]>
  getByStudentId: (studentId: number) => Promise<unknown[]>
  create: (data: unknown) => Promise<unknown>
  update: (id: number, data: unknown) => Promise<unknown>
  delete: (id: number) => Promise<boolean>
}

export interface StatsAPI {
  dashboard: () => Promise<unknown>
}

export interface API {
  students: StudentAPI
  courses: CourseAPI
  learningRecords: LearningRecordAPI
  materials: MaterialAPI
  fees: FeeAPI
  stats: StatsAPI
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: API
  }
}
