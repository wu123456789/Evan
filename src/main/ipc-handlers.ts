import { ipcMain, dialog } from 'electron'
import { copyFileSync, mkdirSync, existsSync } from 'fs'
import { join, basename } from 'path'
import { app } from 'electron'
import {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getAllCourses,
  getCoursesByDateRange,
  getCoursesByStudentId,
  createCourse,
  updateCourse,
  deleteCourse,
  getLearningRecordsByStudentId,
  getAllLearningRecords,
  createLearningRecord,
  updateLearningRecord,
  deleteLearningRecord,
  getAllMaterials,
  createMaterial,
  deleteMaterial,
  getAllFees,
  getFeesByStudentId,
  createFee,
  updateFee,
  deleteFee,
  getDashboardStats
} from './database'

export function registerIpcHandlers(): void {
  // ========== Students ==========
  ipcMain.handle('students:getAll', () => getAllStudents())
  ipcMain.handle('students:getById', (_e, id: number) => getStudentById(id))
  ipcMain.handle('students:create', (_e, data) => createStudent(data))
  ipcMain.handle('students:update', (_e, id: number, data) => updateStudent(id, data))
  ipcMain.handle('students:delete', (_e, id: number) => deleteStudent(id))

  // ========== Courses ==========
  ipcMain.handle('courses:getAll', () => getAllCourses())
  ipcMain.handle('courses:getByDateRange', (_e, start: string, end: string) =>
    getCoursesByDateRange(start, end)
  )
  ipcMain.handle('courses:getByStudentId', (_e, studentId: number) =>
    getCoursesByStudentId(studentId)
  )
  ipcMain.handle('courses:create', (_e, data) => createCourse(data))
  ipcMain.handle('courses:update', (_e, id: number, data) => updateCourse(id, data))
  ipcMain.handle('courses:delete', (_e, id: number) => deleteCourse(id))

  // ========== Learning Records ==========
  ipcMain.handle('learningRecords:getByStudentId', (_e, studentId: number) =>
    getLearningRecordsByStudentId(studentId)
  )
  ipcMain.handle('learningRecords:getAll', () => getAllLearningRecords())
  ipcMain.handle('learningRecords:create', (_e, data) => createLearningRecord(data))
  ipcMain.handle('learningRecords:update', (_e, id: number, data) =>
    updateLearningRecord(id, data)
  )
  ipcMain.handle('learningRecords:delete', (_e, id: number) => deleteLearningRecord(id))

  // ========== Materials ==========
  ipcMain.handle('materials:getAll', () => getAllMaterials())
  ipcMain.handle('materials:create', (_e, data) => createMaterial(data))
  ipcMain.handle('materials:delete', (_e, id: number) => deleteMaterial(id))
  ipcMain.handle('materials:importFile', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: '所有支持的文件', extensions: ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', 'png', 'jpg', 'jpeg'] }
      ]
    })
    if (result.canceled) return []
    const userDataPath = app.getPath('userData')
    const materialsDir = join(userDataPath, 'materials')
    if (!existsSync(materialsDir)) {
      mkdirSync(materialsDir, { recursive: true })
    }
    const files = result.filePaths.map((filePath) => {
      const fileName = basename(filePath)
      const destPath = join(materialsDir, `${Date.now()}_${fileName}`)
      copyFileSync(filePath, destPath)
      return { originalName: fileName, storedPath: destPath }
    })
    return files
  })

  // ========== Fees ==========
  ipcMain.handle('fees:getAll', () => getAllFees())
  ipcMain.handle('fees:getByStudentId', (_e, studentId: number) =>
    getFeesByStudentId(studentId)
  )
  ipcMain.handle('fees:create', (_e, data) => createFee(data))
  ipcMain.handle('fees:update', (_e, id: number, data) => updateFee(id, data))
  ipcMain.handle('fees:delete', (_e, id: number) => deleteFee(id))

  // ========== Statistics ==========
  ipcMain.handle('stats:dashboard', () => getDashboardStats())
}
