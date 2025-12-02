// 体测记录管理路由
import { Router } from 'express';
import {
  createAssessment,
  batchCreateAssessments,
  getAssessmentById,
  updateAssessment,
  deleteAssessment,
} from '../controllers/assessmentController.js';

const router = Router();

// 批量创建体测记录（必须在 /:id 之前定义）
router.post('/batch', batchCreateAssessments);

// 创建体测记录
router.post('/', createAssessment);

// 获取体测记录详情
router.get('/:id', getAssessmentById);

// 更新体测记录
router.put('/:id', updateAssessment);

// 删除体测记录
router.delete('/:id', deleteAssessment);

export default router;
