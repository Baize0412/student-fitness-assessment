// 学生管理路由
import { Router } from 'express';
import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} from '../controllers/studentController.js';
import { getStudentAssessments } from '../controllers/assessmentController.js';

const router = Router();

// 创建学生
router.post('/', createStudent);

// 获取学生列表
router.get('/', getStudents);

// 获取学生详情
router.get('/:id', getStudentById);

// 获取学生的所有体测记录
router.get('/:id/assessments', getStudentAssessments);

// 更新学生信息
router.put('/:id', updateStudent);

// 删除学生
router.delete('/:id', deleteStudent);

export default router;
