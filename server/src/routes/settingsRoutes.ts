// 系统设置路由
import { Router } from 'express';
import {
  getSettings,
  updateSettings,
  exportStudents,
  exportAssessments,
  createBackup,
  restoreBackup,
} from '../controllers/settingsController.js';

const router = Router();

// 获取系统设置
router.get('/', getSettings);

// 更新系统设置
router.put('/', updateSettings);

// 导出学生数据
router.post('/export/students', exportStudents);

// 导出体测数据
router.post('/export/assessments', exportAssessments);

// 创建数据备份
router.post('/backup', createBackup);

// 恢复数据备份
router.post('/restore', restoreBackup);

export default router;
