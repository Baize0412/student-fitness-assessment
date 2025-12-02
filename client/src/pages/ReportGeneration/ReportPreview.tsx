import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import type { ChartOptions } from 'chart.js';
import type { StudentReportData, ClassReportData, GradeReportData } from '../../services';

ChartJS.register(ArcElement, Tooltip, Legend);

interface ReportPreviewProps {
  reportType: 'student' | 'class' | 'grade';
  data: StudentReportData | ClassReportData | GradeReportData;
}

const ReportPreview = ({ reportType, data }: ReportPreviewProps) => {
  const currentDate = new Date().toLocaleDateString('zh-CN');
  const reportNumber = `RPT-${Date.now()}`;

  // 评分等级颜色映射
  const gradeColors: Record<string, string> = {
    EXCELLENT: '#4caf50',
    GOOD: '#1e88e5',
    PASS: '#ff9800',
    FAIL: '#f44336',
  };

  const gradeLabels: Record<string, string> = {
    EXCELLENT: '优秀',
    GOOD: '良好',
    PASS: '及格',
    FAIL: '不及格',
  };

  // 渲染个人报告
  const renderStudentReport = (reportData: StudentReportData) => {
    const { studentInfo, overview, detailedData, chartData, suggestions } = reportData;

    // 环形图配置
    const doughnutData = {
      labels: chartData.labels,
      datasets: [
        {
          data: chartData.values,
          backgroundColor: [
            '#1e88e5',
            '#4caf50',
            '#ff9800',
            '#f44336',
            '#9c27b0',
            '#00bcd4',
            '#ffeb3b',
          ],
          borderWidth: 2,
          borderColor: '#fff',
        },
      ],
    };

    const doughnutOptions: ChartOptions<'doughnut'> = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            boxWidth: 12,
            padding: 10,
            font: { size: 11 },
          },
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              return `${context.label}: ${context.parsed.toFixed(1)}分`;
            },
          },
        },
      },
      cutout: '60%',
      // 添加自定义插件在图表中心绘制文字
      animation: {
        onComplete: function(animation) {
          const chart = animation.chart;
          const ctx = chart.ctx;
          const centerX = (chart.chartArea.left + chart.chartArea.right) / 2;
          const centerY = (chart.chartArea.top + chart.chartArea.bottom) / 2;
          
          ctx.save();
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          // 绘制分数
          ctx.font = 'bold 32px sans-serif';
          ctx.fillStyle = gradeColors[overview.grade];
          ctx.fillText(overview.totalScore.toFixed(1), centerX, centerY - 10);
          
          // 绘制等级
          ctx.font = '14px sans-serif';
          ctx.fillStyle = '#6b7280';
          ctx.fillText(gradeLabels[overview.grade], centerX, centerY + 20);
          
          ctx.restore();
        }
      }
    };

    return (
      <>
        {/* 学生信息 */}
        <div className="mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">学生信息</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">姓名：</span>
              <span className="text-gray-800 font-medium">{studentInfo.name}</span>
            </div>
            <div>
              <span className="text-gray-600">学号：</span>
              <span className="text-gray-800 font-medium">{studentInfo.studentNo}</span>
            </div>
            <div>
              <span className="text-gray-600">性别：</span>
              <span className="text-gray-800 font-medium">
                {studentInfo.gender === 'MALE' ? '男' : '女'}
              </span>
            </div>
            <div>
              <span className="text-gray-600">年级班级：</span>
              <span className="text-gray-800 font-medium">
                {studentInfo.grade} {studentInfo.class}
              </span>
            </div>
            <div>
              <span className="text-gray-600">测试学期：</span>
              <span className="text-gray-800 font-medium">{overview.semester}</span>
            </div>
            <div>
              <span className="text-gray-600">测试日期：</span>
              <span className="text-gray-800 font-medium">
                {new Date(overview.testDate).toLocaleDateString('zh-CN')}
              </span>
            </div>
          </div>
        </div>

        {/* 测试结果总览 */}
        <div className="mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">测试结果总览</h3>
          <div className="flex items-center justify-center">
            <div className="w-64 h-64">
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>
          </div>
        </div>

        {/* 各项指标得分 */}
        <div className="mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">各项指标得分</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    项目
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    测试值
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    单位
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr>
                  <td className="px-4 py-2 text-sm text-gray-800">身高</td>
                  <td className="px-4 py-2 text-sm text-gray-800">{detailedData.height}</td>
                  <td className="px-4 py-2 text-sm text-gray-600">cm</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-sm text-gray-800">体重</td>
                  <td className="px-4 py-2 text-sm text-gray-800">{detailedData.weight}</td>
                  <td className="px-4 py-2 text-sm text-gray-600">kg</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 text-sm text-gray-800">BMI</td>
                  <td className="px-4 py-2 text-sm text-gray-800">{overview.bmi.toFixed(2)}</td>
                  <td className="px-4 py-2 text-sm text-gray-600">-</td>
                </tr>
                {detailedData.vitalCapacity && (
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-800">肺活量</td>
                    <td className="px-4 py-2 text-sm text-gray-800">{detailedData.vitalCapacity}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">ml</td>
                  </tr>
                )}
                {detailedData.standingJump && (
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-800">立定跳远</td>
                    <td className="px-4 py-2 text-sm text-gray-800">{detailedData.standingJump}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">cm</td>
                  </tr>
                )}
                {detailedData.run50m && (
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-800">50米跑</td>
                    <td className="px-4 py-2 text-sm text-gray-800">{detailedData.run50m}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">秒</td>
                  </tr>
                )}
                {detailedData.sitAndReach && (
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-800">坐位体前屈</td>
                    <td className="px-4 py-2 text-sm text-gray-800">{detailedData.sitAndReach}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">cm</td>
                  </tr>
                )}
                {detailedData.pullUps && (
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-800">引体向上</td>
                    <td className="px-4 py-2 text-sm text-gray-800">{detailedData.pullUps}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">次</td>
                  </tr>
                )}
                {detailedData.sitUps && (
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-800">仰卧起坐</td>
                    <td className="px-4 py-2 text-sm text-gray-800">{detailedData.sitUps}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">次</td>
                  </tr>
                )}
                {detailedData.run800m && (
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-800">800米跑</td>
                    <td className="px-4 py-2 text-sm text-gray-800">{detailedData.run800m}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">秒</td>
                  </tr>
                )}
                {detailedData.run1000m && (
                  <tr>
                    <td className="px-4 py-2 text-sm text-gray-800">1000米跑</td>
                    <td className="px-4 py-2 text-sm text-gray-800">{detailedData.run1000m}</td>
                    <td className="px-4 py-2 text-sm text-gray-600">秒</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 改进建议 */}
        {suggestions.length > 0 && (
          <div className="mb-6">
            <h3 className="text-base font-semibold text-gray-800 mb-3">改进建议</h3>
            <div className="border-l-4 border-primary bg-blue-50 p-4">
              <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
                {suggestions.map((suggestion, index) => (
                  <li key={index}>{suggestion}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </>
    );
  };

  // 渲染班级报告
  const renderClassReport = (reportData: ClassReportData) => {
    const { classInfo, overview, detailedData, suggestions } = reportData;

    return (
      <>
        {/* 班级信息 */}
        <div className="mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">班级信息</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">年级班级：</span>
              <span className="text-gray-800 font-medium">
                {classInfo.grade} {classInfo.class}
              </span>
            </div>
            <div>
              <span className="text-gray-600">学生总数：</span>
              <span className="text-gray-800 font-medium">{classInfo.totalStudents}人</span>
            </div>
            <div>
              <span className="text-gray-600">测试学期：</span>
              <span className="text-gray-800 font-medium">{classInfo.semester}</span>
            </div>
          </div>
        </div>

        {/* 总体概况 */}
        <div className="mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">总体概况</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-primary">{overview.averageScore.toFixed(1)}</div>
              <div className="text-sm text-gray-600 mt-1">平均分</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-accent">{overview.excellentRate.toFixed(1)}%</div>
              <div className="text-sm text-gray-600 mt-1">优秀率</div>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-warning">{overview.passRate.toFixed(1)}%</div>
              <div className="text-sm text-gray-600 mt-1">及格率</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-danger">{overview.obesityRate.toFixed(1)}%</div>
              <div className="text-sm text-gray-600 mt-1">肥胖率</div>
            </div>
          </div>
        </div>

        {/* 评分等级分布 */}
        <div className="mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">评分等级分布</h3>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-xl font-bold text-accent">{detailedData.gradeDistribution.excellent}</div>
              <div className="text-sm text-gray-600">优秀</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-primary">{detailedData.gradeDistribution.good}</div>
              <div className="text-sm text-gray-600">良好</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-warning">{detailedData.gradeDistribution.pass}</div>
              <div className="text-sm text-gray-600">及格</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-danger">{detailedData.gradeDistribution.fail}</div>
              <div className="text-sm text-gray-600">不及格</div>
            </div>
          </div>
        </div>

        {/* 改进建议 */}
        {suggestions.length > 0 && (
          <div className="mb-6">
            <h3 className="text-base font-semibold text-gray-800 mb-3">改进建议</h3>
            <div className="border-l-4 border-primary bg-blue-50 p-4">
              <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
                {suggestions.map((suggestion, index) => (
                  <li key={index}>{suggestion}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </>
    );
  };

  // 渲染年级报告
  const renderGradeReport = (reportData: GradeReportData) => {
    const { gradeInfo, overview, classComparison, suggestions } = reportData;

    return (
      <>
        {/* 年级信息 */}
        <div className="mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">年级信息</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">年级：</span>
              <span className="text-gray-800 font-medium">{gradeInfo.grade}</span>
            </div>
            <div>
              <span className="text-gray-600">学生总数：</span>
              <span className="text-gray-800 font-medium">{gradeInfo.totalStudents}人</span>
            </div>
            <div>
              <span className="text-gray-600">班级数：</span>
              <span className="text-gray-800 font-medium">{gradeInfo.totalClasses}个</span>
            </div>
            <div>
              <span className="text-gray-600">测试学期：</span>
              <span className="text-gray-800 font-medium">{gradeInfo.semester}</span>
            </div>
          </div>
        </div>

        {/* 总体概况 */}
        <div className="mb-6">
          <h3 className="text-base font-semibold text-gray-800 mb-3">总体概况</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-primary">{overview.averageScore.toFixed(1)}</div>
              <div className="text-sm text-gray-600 mt-1">平均分</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-accent">{overview.excellentRate.toFixed(1)}%</div>
              <div className="text-sm text-gray-600 mt-1">优秀率</div>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-warning">{overview.passRate.toFixed(1)}%</div>
              <div className="text-sm text-gray-600 mt-1">及格率</div>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-danger">{overview.obesityRate.toFixed(1)}%</div>
              <div className="text-sm text-gray-600 mt-1">肥胖率</div>
            </div>
          </div>
        </div>

        {/* 班级对比 */}
        {classComparison.length > 0 && (
          <div className="mb-6">
            <h3 className="text-base font-semibold text-gray-800 mb-3">班级对比</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      班级
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      学生数
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      平均分
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      优秀率
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      及格率
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {classComparison.map((classData, index) => (
                    <tr key={index}>
                      <td className="px-4 py-2 text-sm text-gray-800">{classData.class}</td>
                      <td className="px-4 py-2 text-sm text-gray-800">{classData.totalStudents}</td>
                      <td className="px-4 py-2 text-sm text-gray-800">{classData.averageScore}</td>
                      <td className="px-4 py-2 text-sm text-gray-800">{classData.excellentRate}%</td>
                      <td className="px-4 py-2 text-sm text-gray-800">{classData.passRate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 改进建议 */}
        {suggestions.length > 0 && (
          <div className="mb-6">
            <h3 className="text-base font-semibold text-gray-800 mb-3">改进建议</h3>
            <div className="border-l-4 border-primary bg-blue-50 p-4">
              <ul className="list-disc list-inside space-y-2 text-sm text-gray-700">
                {suggestions.map((suggestion, index) => (
                  <li key={index}>{suggestion}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-8 border border-gray-200" id="report-preview">
      {/* 报告标题 */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">学生体质健康测试报告</h1>
        <div className="text-sm text-gray-600">
          {reportType === 'student' && '个人报告'}
          {reportType === 'class' && '班级报告'}
          {reportType === 'grade' && '年级报告'}
        </div>
      </div>

      {/* 报告内容 */}
      {reportType === 'student' && renderStudentReport(data as StudentReportData)}
      {reportType === 'class' && renderClassReport(data as ClassReportData)}
      {reportType === 'grade' && renderGradeReport(data as GradeReportData)}

      {/* 报告生成信息 */}
      <div className="text-center text-xs text-gray-500 mt-8 pt-4 border-t border-gray-200">
        <div>报告生成时间：{currentDate}</div>
        <div className="mt-1">报告编号：{reportNumber}</div>
      </div>
    </div>
  );
};

export default ReportPreview;
