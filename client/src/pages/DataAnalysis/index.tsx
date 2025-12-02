import { useState } from 'react';
import { analysisService, type AnalysisStatistics } from '../../services/analysisService';
import { settingsService } from '../../services';
import Select from '../../components/Forms/Select';
import Button from '../../components/Forms/Button';
import ChartCard from '../../components/Charts/ChartCard';
import IndicatorAveragesChart from './IndicatorAveragesChart';
import GenderDistributionChart from './GenderDistributionChart';
import BMIClassificationChart from './BMIClassificationChart';
import GradeDistributionChart from './GradeDistributionChart';
import AIAnalysis from './AIAnalysis';

interface FilterState {
  grade: string;
  class: string;
  gender: string;
  startDate: string;
  endDate: string;
}

const DataAnalysis = () => {
  const [filters, setFilters] = useState<FilterState>({
    grade: '',
    class: '',
    gender: '',
    startDate: '',
    endDate: '',
  });

  const [statistics, setStatistics] = useState<AnalysisStatistics | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleFilterChange = (field: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleExportData = async () => {
    if (!statistics) return;
    
    setExporting(true);
    try {
      const exportFilters: any = {};
      if (filters.grade) exportFilters.grade = filters.grade;
      if (filters.class) exportFilters.class = filters.class;
      if (filters.startDate) exportFilters.startDate = filters.startDate;
      if (filters.endDate) exportFilters.endDate = filters.endDate;

      await settingsService.exportAssessmentsExcel(exportFilters);
      
      // Show success message
      alert('数据导出成功！');
    } catch (error) {
      console.error('Failed to export data:', error);
      alert('数据导出失败，请重试');
    } finally {
      setExporting(false);
    }
  };

  const handleApplyFilters = async () => {
    setLoading(true);
    try {
      const filterOptions: any = {};
      if (filters.grade) filterOptions.grade = filters.grade;
      if (filters.class) filterOptions.class = filters.class;
      if (filters.gender) filterOptions.gender = filters.gender;
      if (filters.startDate) filterOptions.startDate = filters.startDate;
      if (filters.endDate) filterOptions.endDate = filters.endDate;

      const data = await analysisService.getStatistics(filterOptions);
      setStatistics(data);
    } catch (error) {
      console.error('Failed to fetch analysis statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  // 性别选项
  const genderOptions = [
    { value: '', label: '全部性别' },
    { value: 'MALE', label: '男' },
    { value: 'FEMALE', label: '女' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">数据分析</h1>

      {/* 筛选面板 */}
      <div className="bg-white rounded-lg shadow-card p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              年级
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="请输入年级"
              value={filters.grade}
              onChange={(e) => handleFilterChange('grade', e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              班级
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="请输入班级"
              value={filters.class}
              onChange={(e) => handleFilterChange('class', e.target.value)}
            />
          </div>
          
          <Select
            label="性别"
            options={genderOptions}
            value={filters.gender}
            onChange={(e) => handleFilterChange('gender', e.target.value)}
          />
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              测试开始日期
            </label>
            <input
              type="date"
              className="input-field"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              测试结束日期
            </label>
            <input
              type="date"
              className="input-field"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button
            onClick={handleApplyFilters}
            disabled={loading}
            className="bg-primary text-white"
          >
            {loading ? '加载中...' : '应用筛选'}
          </Button>
          {statistics && (
            <Button
              onClick={handleExportData}
              disabled={loading || exporting}
              className="bg-white border border-primary text-primary hover:bg-blue-50"
            >
              <i className="fa fa-download mr-2"></i>
              {exporting ? '导出中...' : '导出数据'}
            </Button>
          )}
        </div>
      </div>

      {/* 数据加载状态 */}
      {loading && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">加载数据中...</p>
        </div>
      )}

      {/* 图表展示区域 */}
      {!loading && statistics && (
        <>
          <div className="mb-4 text-gray-600">
            <p>找到 {statistics.totalRecords} 条记录</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* 各项指标平均分柱状图 */}
            <ChartCard title="各项指标平均值">
              <IndicatorAveragesChart data={statistics.indicatorAverages} />
            </ChartCard>

            {/* 性别分布环形图 */}
            <ChartCard title="性别分布">
              <GenderDistributionChart data={statistics.genderDistribution} />
            </ChartCard>

            {/* BMI 分类图（分男女对比） */}
            <ChartCard title="BMI 分类分布（男女对比）">
              <BMIClassificationChart data={statistics.bmiClassification} />
            </ChartCard>

            {/* 评分等级分布图（分男女对比） */}
            <ChartCard title="评分等级分布（男女对比）">
              <GradeDistributionChart data={statistics.gradeDistribution} />
            </ChartCard>
          </div>

          {/* AI 智能分析 */}
          <AIAnalysis statistics={statistics} />
        </>
      )}

      {/* 无数据提示 */}
      {!loading && !statistics && (
        <div className="text-center py-12 text-gray-500">
          <i className="fa fa-bar-chart text-4xl mb-4"></i>
          <p>请选择筛选条件并点击"应用筛选"查看数据分析</p>
        </div>
      )}
    </div>
  );
};

export default DataAnalysis;
