import { useState } from 'react';
import { analysisService, type AnalysisStatistics, type AIAnalysisResult } from '../../services/analysisService';
import Button from '../../components/Forms/Button';

interface AIAnalysisProps {
  statistics: AnalysisStatistics;
}

const AIAnalysis = ({ statistics }: AIAnalysisProps) => {
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateAnalysis = async () => {
    setLoading(true);
    try {
      const result = await analysisService.generateAIAnalysis(statistics);
      setAnalysis(result);
    } catch (error) {
      console.error('Failed to generate AI analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-card p-6 mt-6">
      {/* 标题和按钮 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center mr-4">
            <i className="fa fa-lightbulb-o text-white text-xl"></i>
          </div>
          <h2 className="text-xl font-bold text-gray-800">AI 智能分析与建议</h2>
        </div>
        
        {!analysis && (
          <Button
            onClick={handleGenerateAnalysis}
            disabled={loading}
            className="bg-primary text-white"
          >
            {loading ? '分析中...' : '生成 AI 分析'}
          </Button>
        )}
      </div>

      {/* 加载状态 */}
      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">AI 正在分析数据...</p>
        </div>
      )}

      {/* 分析结果 */}
      {!loading && analysis && (
        <div className="space-y-6">
          {/* 数据分析总结 */}
          <div className="border-l-4 border-primary bg-blue-50 p-4 rounded">
            <h3 className="font-semibold text-gray-800 mb-2">数据分析总结</h3>
            <p className="text-gray-700">{analysis.summary}</p>
          </div>

          {/* 关键发现 */}
          <div>
            <h3 className="font-semibold text-gray-800 mb-3">关键发现</h3>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              {analysis.keyFindings.map((finding, index) => (
                <li key={index}>{finding}</li>
              ))}
            </ul>
          </div>

          {/* 改善建议 */}
          <div className="border-l-4 border-accent bg-green-50 p-4 rounded">
            <h3 className="font-semibold text-gray-800 mb-3">改善建议</h3>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              {analysis.suggestions.map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </div>

          {/* 重新生成按钮 */}
          <div className="flex justify-end">
            <Button
              onClick={handleGenerateAnalysis}
              disabled={loading}
              className="bg-white border border-primary text-primary"
            >
              重新生成分析
            </Button>
          </div>
        </div>
      )}

      {/* 未生成提示 */}
      {!loading && !analysis && (
        <div className="text-center py-8 text-gray-500">
          <i className="fa fa-lightbulb-o text-4xl mb-4"></i>
          <p>点击"生成 AI 分析"按钮，获取智能数据分析和改善建议</p>
        </div>
      )}
    </div>
  );
};

export default AIAnalysis;
