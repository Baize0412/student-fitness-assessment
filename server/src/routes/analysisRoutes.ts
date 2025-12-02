// 数据分析路由
import { Router } from 'express';
import { getAnalysisStatistics, generateAIAnalysis } from '../controllers/analysisController.js';

const router = Router();

// 获取数据分析统计数据
router.get('/statistics', getAnalysisStatistics);

// AI 智能分析
router.post('/ai', generateAIAnalysis);

export default router;
