import { useState, useEffect } from 'react';
import { settingsService } from '../../services';
import type { Settings as SettingsType } from '../../types';

const Settings = () => {
  const [, setSettings] = useState<SettingsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // 表单状态
  const [formData, setFormData] = useState({
    schoolName: '',
    academicYear: '',
    semester: '',
    scoringStandardVersion: '',
  });

  // 权限状态（简化版，仅前端控制）
  const [permissions, setPermissions] = useState({
    dataEntry: true,
    dataAnalysis: true,
    reportGeneration: true,
    systemSettings: true,
  });

  // 加载设置
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await settingsService.getSettings();
      setSettings(data);
      setFormData({
        schoolName: data.schoolName,
        academicYear: data.academicYear,
        semester: data.semester,
        scoringStandardVersion: data.scoringStandardVersion,
      });
    } catch (error) {
      showMessage('error', '加载设置失败');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      await settingsService.updateSettings(formData);
      showMessage('success', '保存设置成功');
      loadSettings();
    } catch (error) {
      showMessage('error', '保存设置失败');
    } finally {
      setSaving(false);
    }
  };

  const handleExportStudents = async () => {
    try {
      await settingsService.exportStudentsExcel();
      showMessage('success', '导出学生数据成功');
    } catch (error) {
      showMessage('error', '导出学生数据失败');
    }
  };

  const handleExportAssessments = async () => {
    try {
      await settingsService.exportAssessmentsExcel();
      showMessage('success', '导出体测数据成功');
    } catch (error) {
      showMessage('error', '导出体测数据失败');
    }
  };

  const handleBackup = async () => {
    try {
      const backupData = await settingsService.createBackup();
      const dataStr = JSON.stringify(backupData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      showMessage('success', '创建数据备份成功');
    } catch (error) {
      showMessage('error', '创建数据备份失败');
    }
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const backupData = JSON.parse(text);
      
      if (window.confirm('确定要恢复数据备份吗？这将覆盖所有现有数据！')) {
        await settingsService.restoreBackup(backupData);
        showMessage('success', '恢复数据备份成功');
        loadSettings();
      }
    } catch (error) {
      showMessage('error', '恢复数据备份失败');
    }
    e.target.value = '';
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    showMessage('success', '数据导入功能请使用数据录入页面的批量导入');
    e.target.value = '';
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">加载中...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">系统设置</h1>

      {/* 消息提示 */}
      {message && (
        <div
          className={`mb-4 p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* 三列布局 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 基本设置卡片 */}
        <div className="bg-white rounded-lg shadow-card p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">基本设置</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                学校名称
              </label>
              <input
                type="text"
                name="schoolName"
                value={formData.schoolName}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                学年
              </label>
              <select
                name="academicYear"
                value={formData.academicYear}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="2024-2025">2024-2025</option>
                <option value="2023-2024">2023-2024</option>
                <option value="2022-2023">2022-2023</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                学期
              </label>
              <select
                name="semester"
                value={formData.semester}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="秋季">秋季</option>
                <option value="春季">春季</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                评分标准版本
              </label>
              <select
                name="scoringStandardVersion"
                value={formData.scoringStandardVersion}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="2014版">2014版</option>
                <option value="2007版">2007版</option>
              </select>
            </div>

            <button
              onClick={handleSaveSettings}
              disabled={saving}
              className="w-full bg-primary text-white rounded-lg px-6 py-2 hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {saving ? '保存中...' : '保存设置'}
            </button>
          </div>
        </div>

        {/* 数据管理卡片 */}
        <div className="bg-white rounded-lg shadow-card p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">数据管理</h2>
          
          <div className="space-y-4">
            {/* 数据导入 */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <i className="fa fa-upload text-primary text-xl mr-3"></i>
                <div>
                  <h3 className="font-medium text-gray-800">数据导入</h3>
                  <p className="text-sm text-gray-600">从Excel文件导入数据</p>
                </div>
              </div>
              <label className="block">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleImportData}
                  className="hidden"
                />
                <span className="block w-full text-center bg-white border border-primary text-primary rounded-lg px-4 py-2 hover:bg-blue-50 transition-colors cursor-pointer">
                  选择文件
                </span>
              </label>
            </div>

            {/* 数据导出 */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <i className="fa fa-download text-primary text-xl mr-3"></i>
                <div>
                  <h3 className="font-medium text-gray-800">数据导出</h3>
                  <p className="text-sm text-gray-600">导出为Excel格式</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleExportStudents}
                  className="flex-1 bg-white border border-primary text-primary rounded-lg px-4 py-2 hover:bg-blue-50 transition-colors"
                >
                  学生数据
                </button>
                <button
                  onClick={handleExportAssessments}
                  className="flex-1 bg-white border border-primary text-primary rounded-lg px-4 py-2 hover:bg-blue-50 transition-colors"
                >
                  体测数据
                </button>
              </div>
            </div>

            {/* 数据备份 */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <i className="fa fa-database text-primary text-xl mr-3"></i>
                <div>
                  <h3 className="font-medium text-gray-800">数据备份</h3>
                  <p className="text-sm text-gray-600">创建完整数据备份</p>
                </div>
              </div>
              <button
                onClick={handleBackup}
                className="w-full bg-white border border-primary text-primary rounded-lg px-4 py-2 hover:bg-blue-50 transition-colors"
              >
                创建备份
              </button>
            </div>

            {/* 数据恢复 */}
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <i className="fa fa-refresh text-primary text-xl mr-3"></i>
                <div>
                  <h3 className="font-medium text-gray-800">数据恢复</h3>
                  <p className="text-sm text-gray-600">从备份文件恢复数据</p>
                </div>
              </div>
              <label className="block">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleRestore}
                  className="hidden"
                />
                <span className="block w-full text-center bg-white border border-primary text-primary rounded-lg px-4 py-2 hover:bg-blue-50 transition-colors cursor-pointer">
                  选择备份文件
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* 用户管理卡片（简化版） */}
        <div className="bg-white rounded-lg shadow-card p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">用户管理</h2>
          
          {/* 密码修改 */}
          <div className="mb-6">
            <h3 className="font-medium text-gray-800 mb-3">密码修改</h3>
            <div className="space-y-3">
              <input
                type="password"
                placeholder="当前密码"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <input
                type="password"
                placeholder="新密码"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <input
                type="password"
                placeholder="确认新密码"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <button className="w-full bg-primary text-white rounded-lg px-6 py-2 hover:bg-blue-600 transition-colors">
                修改密码
              </button>
            </div>
          </div>

          {/* 用户权限 */}
          <div>
            <h3 className="font-medium text-gray-800 mb-3">用户权限</h3>
            <div className="space-y-3">
              {[
                { key: 'dataEntry', label: '数据录入' },
                { key: 'dataAnalysis', label: '数据分析' },
                { key: 'reportGeneration', label: '报告生成' },
                { key: 'systemSettings', label: '系统设置' },
              ].map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-gray-700">{label}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permissions[key as keyof typeof permissions]}
                      onChange={(e) =>
                        setPermissions(prev => ({ ...prev, [key]: e.target.checked }))
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
