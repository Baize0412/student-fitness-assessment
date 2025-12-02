import { useState, useEffect } from 'react';
import { Select, Button } from '../../components/Forms';
import { studentService, reportService } from '../../services';
import type { StudentReportData, ClassReportData, GradeReportData } from '../../services';
import ReportPreview from './ReportPreview';
import {
  exportToPDF,
  exportStudentReportToExcel,
  exportClassReportToExcel,
  exportGradeReportToExcel,
} from '../../utils';

type ReportType = 'student' | 'class' | 'grade' | null;
type ReportFormat = 'pdf' | 'excel' | 'print';

interface ReportConfig {
  reportType: ReportType;
  studentId?: string;
  grade?: string;
  class?: string;
  semester?: string;
  format: ReportFormat;
  includeOverview: boolean;
  includeDetailedData: boolean;
  includeCharts: boolean;
  includeComparison: boolean;
  includeSuggestions: boolean;
  includeHistoricalData: boolean;
}

const ReportGeneration = () => {
  const [selectedType, setSelectedType] = useState<ReportType>(null);
  const [config, setConfig] = useState<ReportConfig>({
    reportType: null,
    format: 'pdf',
    includeOverview: true,
    includeDetailedData: true,
    includeCharts: true,
    includeComparison: true,
    includeSuggestions: true,
    includeHistoricalData: true,
  });
  
  const [students, setStudents] = useState<Array<{ id: string; name: string; studentNo: string }>>([]);
  const [reportData, setReportData] = useState<StudentReportData | ClassReportData | GradeReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // 获取学生列表（用于个人报告选择）
  useEffect(() => {
    const fetchStudents = async () => {
      setLoadingStudents(true);
      try {
        const response = await studentService.getStudents({ pageSize: 1000 });
        setStudents(response.data);
      } catch (error) {
        console.error('Failed to fetch students:', error);
        setError('获取学生列表失败，请刷新页面重试');
      } finally {
        setLoadingStudents(false);
      }
    };
    fetchStudents();
  }, []);

  // 当选择报告类型时，更新配置并清空报告数据
  useEffect(() => {
    setConfig(prev => ({ ...prev, reportType: selectedType }));
    setReportData(null);
    setError(null);
  }, [selectedType]);

  // 生成报告
  const handleGenerateReport = async () => {
    setLoading(true);
    setError(null);
    setReportData(null);

    try {
      if (config.reportType === 'student') {
        if (!config.studentId) {
          setError('请选择学生');
          return;
        }
        const data = await reportService.getStudentReport(config.studentId, config.semester);
        setReportData(data);
      } else if (config.reportType === 'class') {
        if (!config.grade || !config.class) {
          setError('请选择年级和班级');
          return;
        }
        const data = await reportService.getClassReport(config.grade, config.class, config.semester);
        setReportData(data);
      } else if (config.reportType === 'grade') {
        if (!config.grade) {
          setError('请选择年级');
          return;
        }
        const data = await reportService.getGradeReport(config.grade, config.semester);
        setReportData(data);
      }
    } catch (err) {
      console.error('Failed to generate report:', err);
      setError('生成报告失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 导出 PDF
  const handleExportPDF = async () => {
    if (!reportData) return;

    setExporting(true);
    try {
      // 生成文件名
      let filename = '体质健康测试报告';
      if (config.reportType === 'student' && 'studentInfo' in reportData) {
        filename = `${reportData.studentInfo.name}_体质健康测试报告`;
      } else if (config.reportType === 'class' && 'classInfo' in reportData) {
        filename = `${reportData.classInfo.grade}_${reportData.classInfo.class}_体质健康测试报告`;
      } else if (config.reportType === 'grade' && 'gradeInfo' in reportData) {
        filename = `${reportData.gradeInfo.grade}_体质健康测试报告`;
      }
      filename += '.pdf';

      await exportToPDF('report-preview', filename);
    } catch (err) {
      console.error('Failed to export PDF:', err);
      setError('PDF 导出失败，请稍后重试');
    } finally {
      setExporting(false);
    }
  };

  // 导出 Excel
  const handleExportExcel = () => {
    if (!reportData) return;

    try {
      // 生成文件名
      let filename = '体质健康测试报告';
      if (config.reportType === 'student' && 'studentInfo' in reportData) {
        filename = `${reportData.studentInfo.name}_体质健康测试报告`;
        exportStudentReportToExcel(reportData as StudentReportData, `${filename}.xlsx`);
      } else if (config.reportType === 'class' && 'classInfo' in reportData) {
        filename = `${reportData.classInfo.grade}_${reportData.classInfo.class}_体质健康测试报告`;
        exportClassReportToExcel(reportData as ClassReportData, `${filename}.xlsx`);
      } else if (config.reportType === 'grade' && 'gradeInfo' in reportData) {
        filename = `${reportData.gradeInfo.grade}_体质健康测试报告`;
        exportGradeReportToExcel(reportData as GradeReportData, `${filename}.xlsx`);
      }
    } catch (err) {
      console.error('Failed to export Excel:', err);
      setError('Excel 导出失败，请稍后重试');
    }
  };

  const reportTypes = [
    {
      id: 'student' as const,
      icon: 'fa-user',
      title: '个人报告',
      description: '生成单个学生的详细体质健康测试报告',
    },
    {
      id: 'class' as const,
      icon: 'fa-users',
      title: '班级报告',
      description: '生成班级整体情况和学生列表报告',
    },
    {
      id: 'grade' as const,
      icon: 'fa-graduation-cap',
      title: '年级报告',
      description: '生成年级整体情况和班级对比报告',
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">报告生成</h1>

      {/* 报告类型选择卡片 */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">选择报告类型</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reportTypes.map((type) => (
            <div
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`bg-white rounded-lg shadow-md cursor-pointer transition-all hover:shadow-lg ${
                selectedType === type.id ? 'ring-2 ring-primary' : ''
              }`}
            >
              {/* 顶部浅蓝色背景区域 + 大图标居中 */}
              <div className="bg-light rounded-t-lg py-8 flex items-center justify-center">
                <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center">
                  <i className={`fa ${type.icon} text-4xl text-white`}></i>
                </div>
              </div>
              {/* 标题和描述 */}
              <div className="p-6 text-center">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{type.title}</h3>
                <p className="text-sm text-gray-600">{type.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 报告配置表单 */}
      {selectedType && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">报告配置</h2>
          
          <div className="space-y-6">
            {/* 报告类型和选择器 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Select
                label="报告类型"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as ReportType)}
                options={[
                  { value: 'student', label: '个人报告' },
                  { value: 'class', label: '班级报告' },
                  { value: 'grade', label: '年级报告' },
                ]}
              />

              {/* 动态选择器 */}
              {selectedType === 'student' && (
                <Select
                  label="选择学生"
                  value={config.studentId || ''}
                  onChange={(e) => setConfig({ ...config, studentId: e.target.value })}
                  disabled={loadingStudents}
                  options={[
                    { value: '', label: loadingStudents ? '加载中...' : students.length === 0 ? '暂无学生数据' : '请选择学生' },
                    ...students.map(s => ({
                      value: s.id,
                      label: `${s.name} (${s.studentNo})`,
                    })),
                  ]}
                />
              )}

              {selectedType === 'class' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      选择年级
                    </label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="请输入年级"
                      value={config.grade || ''}
                      onChange={(e) => setConfig({ ...config, grade: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      选择班级
                    </label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="请输入班级"
                      value={config.class || ''}
                      onChange={(e) => setConfig({ ...config, class: e.target.value })}
                    />
                  </div>
                </>
              )}

              {selectedType === 'grade' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    选择年级
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="请输入年级"
                    value={config.grade || ''}
                    onChange={(e) => setConfig({ ...config, grade: e.target.value })}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  测试学期
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="请输入学期（如：2024-1）"
                  value={config.semester || ''}
                  onChange={(e) => setConfig({ ...config, semester: e.target.value })}
                />
              </div>

              <Select
                label="报告格式"
                value={config.format}
                onChange={(e) => setConfig({ ...config, format: e.target.value as ReportFormat })}
                options={[
                  { value: 'pdf', label: 'PDF' },
                  { value: 'excel', label: 'Excel' },
                  { value: 'print', label: '打印' },
                ]}
              />
            </div>

            {/* 报告内容复选框 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">报告内容</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.includeOverview}
                    onChange={(e) => setConfig({ ...config, includeOverview: e.target.checked })}
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <span className="text-sm text-gray-700">总体概况</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.includeDetailedData}
                    onChange={(e) => setConfig({ ...config, includeDetailedData: e.target.checked })}
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <span className="text-sm text-gray-700">详细数据</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.includeCharts}
                    onChange={(e) => setConfig({ ...config, includeCharts: e.target.checked })}
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <span className="text-sm text-gray-700">图表分析</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.includeComparison}
                    onChange={(e) => setConfig({ ...config, includeComparison: e.target.checked })}
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <span className="text-sm text-gray-700">对比分析</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.includeSuggestions}
                    onChange={(e) => setConfig({ ...config, includeSuggestions: e.target.checked })}
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <span className="text-sm text-gray-700">改进建议</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.includeHistoricalData}
                    onChange={(e) => setConfig({ ...config, includeHistoricalData: e.target.checked })}
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <span className="text-sm text-gray-700">历史数据</span>
                </label>
              </div>
            </div>

            {/* 生成报告按钮 */}
            <div className="flex justify-end">
              <Button
                variant="primary"
                icon="fa-file-text-o"
                loading={loading}
                onClick={handleGenerateReport}
              >
                生成报告
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
          <div className="flex items-center">
            <i className="fa fa-exclamation-circle text-red-500 mr-2"></i>
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}

      {/* 报告预览 */}
      {reportData && selectedType && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">报告预览</h2>
            <div className="flex space-x-3">
              <Button
                variant="primary"
                icon="fa-file-pdf-o"
                loading={exporting}
                onClick={handleExportPDF}
              >
                导出 PDF
              </Button>
              <Button
                variant="outline"
                icon="fa-file-excel-o"
                onClick={handleExportExcel}
              >
                导出 Excel
              </Button>
            </div>
          </div>
          <ReportPreview reportType={selectedType} data={reportData} />
        </div>
      )}
    </div>
  );
};

export default ReportGeneration;
