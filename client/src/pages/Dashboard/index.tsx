import { useEffect, useState } from 'react';
import { StatCard } from '../../components/Cards';
import { getDashboardStatistics, type DashboardStatistics } from '../../services';
import ScoreDistributionChart from './ScoreDistributionChart';
import IndicatorRadarChart from './IndicatorRadarChart';
import TrendLineChart from './TrendLineChart';
import BMIPieChart from './BMIPieChart';

const Dashboard = () => {
  const [statistics, setStatistics] = useState<DashboardStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getDashboardStatistics();
        setStatistics(data);
      } catch (err) {
        console.error('Failed to fetch dashboard statistics:', err);
        setError('加载数据失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-6">数据仪表盘</h1>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-600">加载中...</div>
        </div>
      </div>
    );
  }

  if (error || !statistics) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-6">数据仪表盘</h1>
        <div className="flex items-center justify-center h-64">
          <div className="text-red-600">{error || '加载数据失败'}</div>
        </div>
      </div>
    );
  }

  const { overview } = statistics;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">数据仪表盘</h1>
      
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon="fa-users"
          title="总学生数"
          value={overview.totalStudents}
          color="blue"
        />
        <StatCard
          icon="fa-trophy"
          title="优秀率"
          value={`${overview.excellentRate}%`}
          color="green"
        />
        <StatCard
          icon="fa-exclamation-triangle"
          title="需改善人数"
          value={overview.needImprovementCount}
          color="orange"
        />
        <StatCard
          icon="fa-heartbeat"
          title="肥胖率"
          value={`${overview.obesityRate}%`}
          color="red"
        />
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card h-80">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">评分分布</h3>
          <div className="h-64">
            <ScoreDistributionChart data={statistics.scoreDistribution} />
          </div>
        </div>
        <div className="card h-80">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">指标完成情况</h3>
          <div className="h-64">
            <IndicatorRadarChart data={statistics.indicatorAverages} />
          </div>
        </div>
        <div className="card h-80">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">多学期趋势</h3>
          <div className="h-64">
            {statistics.trendData.length > 0 ? (
              <TrendLineChart data={statistics.trendData} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                暂无多学期数据
              </div>
            )}
          </div>
        </div>
        <div className="card h-80">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">BMI 分布</h3>
          <div className="h-64">
            <BMIPieChart data={statistics.bmiDistribution} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
