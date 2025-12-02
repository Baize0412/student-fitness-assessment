// 报告生成路由
import { Router } from 'express';
import {
  getStudentReport,
  getClassReport,
  getGradeReport,
} from '../controllers/reportController.js';

const router = Router();

// 获取个人报告数据
router.get('/student/:studentId', getStudentReport);

// 获取班级报告数据
router.get('/class/:grade/:class', getClassReport);

// 获取年级报告数据
router.get('/grade/:grade', getGradeReport);

export default router;
