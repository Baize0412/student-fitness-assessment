import { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { assessmentService } from '../../services/assessmentService';
import type { CreateAssessmentInput } from '../../types';
import Button from '../../components/Forms/Button';

interface ParsedRow {
  rowNumber: number;
  data: any;
  errors: string[];
  isValid: boolean;
}

interface BatchImportProps {
  onClose: () => void;
  onSuccess: () => void;
}

const BatchImport = ({ onClose, onSuccess }: BatchImportProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setParsedData([]);
      setMessage(null);
    }
  };

  const validateRow = (row: any, rowNumber: number): ParsedRow => {
    const errors: string[] = [];
    
    // Required fields validation
    if (!row['学号']) errors.push('学号不能为空');
    if (!row['姓名']) errors.push('姓名不能为空');
    if (!row['性别']) errors.push('性别不能为空');
    if (!row['出生日期']) errors.push('出生日期不能为空');
    if (!row['年级']) errors.push('年级不能为空');
    if (!row['班级']) errors.push('班级不能为空');
    if (!row['学期']) errors.push('学期不能为空');
    if (!row['测试日期']) errors.push('测试日期不能为空');
    if (!row['身高']) errors.push('身高不能为空');
    if (!row['体重']) errors.push('体重不能为空');

    // Gender validation
    if (row['性别'] && !['男', '女', 'MALE', 'FEMALE'].includes(row['性别'])) {
      errors.push('性别必须是"男"或"女"');
    }

    // Numeric validation
    if (row['身高']) {
      const height = parseFloat(row['身高']);
      if (isNaN(height) || height < 50 || height > 250) {
        errors.push('身高应在50-250cm之间');
      }
    }

    if (row['体重']) {
      const weight = parseFloat(row['体重']);
      if (isNaN(weight) || weight < 10 || weight > 200) {
        errors.push('体重应在10-200kg之间');
      }
    }

    return {
      rowNumber,
      data: row,
      errors,
      isValid: errors.length === 0,
    };
  };

  const handleParseFile = async () => {
    if (!file) return;

    setIsProcessing(true);
    setMessage(null);

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      if (jsonData.length === 0) {
        setMessage({ type: 'error', text: 'Excel文件为空' });
        setIsProcessing(false);
        return;
      }

      const parsed = jsonData.map((row, index) => validateRow(row, index + 2)); // +2 because row 1 is header
      setParsedData(parsed);

      const validCount = parsed.filter(r => r.isValid).length;
      const errorCount = parsed.length - validCount;

      if (errorCount > 0) {
        setMessage({ 
          type: 'error', 
          text: `解析完成：${validCount} 条有效记录，${errorCount} 条错误记录` 
        });
      } else {
        setMessage({ 
          type: 'success', 
          text: `解析完成：共 ${validCount} 条有效记录` 
        });
      }
    } catch (error) {
      setMessage({ type: 'error', text: '文件解析失败，请确保文件格式正确' });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatDate = (dateValue: any): string => {
    if (!dateValue) return '';
    
    // If it's already a string in YYYY-MM-DD format
    if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
      return dateValue;
    }
    
    // If it's an Excel date number
    if (typeof dateValue === 'number') {
      const date = XLSX.SSF.parse_date_code(dateValue);
      return `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
    }
    
    // Try to parse as date
    const date = new Date(dateValue);
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0];
    }
    
    return '';
  };

  const handleSubmit = async () => {
    const validRows = parsedData.filter(r => r.isValid);
    
    if (validRows.length === 0) {
      setMessage({ type: 'error', text: '没有有效的数据可以提交' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      // Note: This is a simplified implementation
      // In a real scenario, you'd want to batch create students first, then assessments
      // For now, we'll assume students exist or create them inline
      
      const assessments: CreateAssessmentInput[] = validRows.map(row => {
        const data = row.data;
        return {
          studentId: data['学号'], // This should be the actual student ID from database
          semester: data['学期'],
          testDate: formatDate(data['测试日期']),
          height: parseFloat(data['身高']),
          weight: parseFloat(data['体重']),
          vitalCapacity: data['肺活量'] ? parseFloat(data['肺活量']) : undefined,
          standingJump: data['立定跳远'] ? parseFloat(data['立定跳远']) : undefined,
          pullUps: data['引体向上'] ? parseInt(data['引体向上']) : undefined,
          sitUps: data['仰卧起坐'] ? parseInt(data['仰卧起坐']) : undefined,
          run50m: data['50米跑'] ? parseFloat(data['50米跑']) : undefined,
          run800m: data['800米跑'] ? parseFloat(data['800米跑']) : undefined,
          run1000m: data['1000米跑'] ? parseFloat(data['1000米跑']) : undefined,
          sitAndReach: data['坐位体前屈'] ? parseFloat(data['坐位体前屈']) : undefined,
        };
      });

      await assessmentService.batchCreateAssessments(assessments);
      
      setMessage({ 
        type: 'success', 
        text: `成功导入 ${validRows.length} 条记录` 
      });
      
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error?.message || '批量导入失败，请重试',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-gray-800">批量导入</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <i className="fa fa-times text-2xl"></i>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* File Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择 Excel 文件
            </label>
            <div className="flex items-center space-x-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                icon="fa-upload"
              >
                选择文件
              </Button>
              {file && (
                <span className="text-sm text-gray-600">
                  <i className="fa fa-file-excel-o mr-2 text-green-600"></i>
                  {file.name}
                </span>
              )}
              {file && !parsedData.length && (
                <Button
                  onClick={handleParseFile}
                  disabled={isProcessing}
                  icon={isProcessing ? 'fa-spinner fa-spin' : 'fa-check'}
                >
                  {isProcessing ? '解析中...' : '解析文件'}
                </Button>
              )}
            </div>
          </div>

          {/* Message */}
          {message && (
            <div
              className={`mb-6 p-4 rounded-lg ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Excel Format Guide */}
          {!parsedData.length && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">
                <i className="fa fa-info-circle mr-2"></i>
                Excel 文件格式说明
              </h3>
              <p className="text-sm text-blue-800 mb-2">
                请确保 Excel 文件包含以下列（第一行为表头）：
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-blue-700">
                <div>• 学号 *</div>
                <div>• 姓名 *</div>
                <div>• 性别 * (男/女)</div>
                <div>• 出生日期 *</div>
                <div>• 年级 *</div>
                <div>• 班级 *</div>
                <div>• 学期 *</div>
                <div>• 测试日期 *</div>
                <div>• 身高 * (cm)</div>
                <div>• 体重 * (kg)</div>
                <div>• 肺活量 (ml)</div>
                <div>• 50米跑 (秒)</div>
                <div>• 立定跳远 (cm)</div>
                <div>• 坐位体前屈 (cm)</div>
                <div>• 引体向上 (次)</div>
                <div>• 仰卧起坐 (次)</div>
                <div>• 800米跑 (秒)</div>
                <div>• 1000米跑 (秒)</div>
              </div>
              <p className="text-xs text-blue-600 mt-2">* 表示必填字段</p>
            </div>
          )}

          {/* Preview Table */}
          {parsedData.length > 0 && (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        行号
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        状态
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        学号
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        姓名
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        性别
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        年级
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        错误信息
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {parsedData.map((row) => (
                      <tr
                        key={row.rowNumber}
                        className={row.isValid ? '' : 'bg-red-50'}
                      >
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {row.rowNumber}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {row.isValid ? (
                            <span className="text-green-600">
                              <i className="fa fa-check-circle mr-1"></i>
                              有效
                            </span>
                          ) : (
                            <span className="text-red-600">
                              <i className="fa fa-times-circle mr-1"></i>
                              错误
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {row.data['学号'] || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {row.data['姓名'] || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {row.data['性别'] || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          {row.data['年级'] || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-red-600">
                          {row.errors.join('; ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {parsedData.length > 0 && (
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                共 {parsedData.length} 条记录，
                <span className="text-green-600 font-medium">
                  {parsedData.filter(r => r.isValid).length} 条有效
                </span>
                ，
                <span className="text-red-600 font-medium">
                  {parsedData.filter(r => !r.isValid).length} 条错误
                </span>
              </div>
              <div className="flex space-x-4">
                <Button variant="secondary" onClick={onClose}>
                  取消
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting || parsedData.filter(r => r.isValid).length === 0}
                >
                  {isSubmitting ? '导入中...' : '确认导入'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BatchImport;
