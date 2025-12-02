// 仪表盘路由
import { Router } from 'express';
import { getDashboardStatistics } from '../controllers/dashboardController.js';

const router = Router();

// 获取仪表盘统计数据
router.get('/statistics', getDashboardStatistics);

export default router;
