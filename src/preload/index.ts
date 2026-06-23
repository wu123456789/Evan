import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Expose IPC methods to renderer
const api = {
  // Students
  students: {
    getAll: () => ipcRenderer.invoke('students:getAll'),
    getById: (id: number) => ipcRenderer.invoke('students:getById', id),
    create: (data: unknown) => ipcRenderer.invoke('students:create', data),
    update: (id: number, data: unknown) => ipcRenderer.invoke('students:update', id, data),
    delete: (id: number) => ipcRenderer.invoke('students:delete', id)
  },
  // Courses
  courses: {
    getAll: () => ipcRenderer.invoke('courses:getAll'),
    getByDateRange: (start: string, end: string) =>
      ipcRenderer.invoke('courses:getByDateRange', start, end),
    getByStudentId: (studentId: number) =>
      ipcRenderer.invoke('courses:getByStudentId', studentId),
    create: (data: unknown) => ipcRenderer.invoke('courses:create', data),
    update: (id: number, data: unknown) => ipcRenderer.invoke('courses:update', id, data),
    delete: (id: number) => ipcRenderer.invoke('courses:delete', id)
  },
  // Learning Records
  learningRecords: {
    getByStudentId: (studentId: number) =>
      ipcRenderer.invoke('learningRecords:getByStudentId', studentId),
    getAll: () => ipcRenderer.invoke('learningRecords:getAll'),
    create: (data: unknown) => ipcRenderer.invoke('learningRecords:create', data),
    update: (id: number, data: unknown) =>
      ipcRenderer.invoke('learningRecords:update', id, data),
    delete: (id: number) => ipcRenderer.invoke('learningRecords:delete', id)
  },
  // Materials
  materials: {
    getAll: () => ipcRenderer.invoke('materials:getAll'),
    create: (data: unknown) => ipcRenderer.invoke('materials:create', data),
    delete: (id: number) => ipcRenderer.invoke('materials:delete', id),
    importFile: () => ipcRenderer.invoke('materials:importFile')
  },
  // Fees
  fees: {
    getAll: () => ipcRenderer.invoke('fees:getAll'),
    getByStudentId: (studentId: number) =>
      ipcRenderer.invoke('fees:getByStudentId', studentId),
    create: (data: unknown) => ipcRenderer.invoke('fees:create', data),
    update: (id: number, data: unknown) => ipcRenderer.invoke('fees:update', id, data),
    delete: (id: number) => ipcRenderer.invoke('fees:delete', id)
  },
  // Statistics
  stats: {
    dashboard: () => ipcRenderer.invoke('stats:dashboard')
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
