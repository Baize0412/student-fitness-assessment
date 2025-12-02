import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { studentService } from '../../services/studentService';
import { assessmentService } from '../../services/assessmentService';
import { Gender } from '../../types';
import { calculateBMI, getBMICategory } from '../../utils/calculations';
import Input from '../../components/Forms/Input';
import Select from '../../components/Forms/Select';
import Button from '../../components/Forms/Button';
import BatchImport from './BatchImport';

// Zod validation schema for student information
const studentInfoSchema = z.object({
  studentNo: z.string().min(1, '学号不能为空'),
  name: z.string().min(1, '姓名不能为空'),
  gender: z.enum(['MALE', 'FEMALE'], { message: '请选择性别' }),
  birthDate: z.string().min(1, '出生日期不能为空'),
  grade: z.string().min(1, '年级不能为空'),
  class: z.string().min(1, '班级不能为空'),
});

type StudentInfoFormData = z.infer<typeof studentInfoSchema>;

// Zod validation schema for assessment data
const assessmentSchema = z.object({
  semester: z.string().min(1, '学期不能为空'),
  testDate: z.string().min(1, '测试日期不能为空'),
  height: z.string().min(1, '身高不能为空').refine(
    (val) => {
      const num = parseFloat(val);
      return !isNaN(num) && num >= 50 && num <= 250;
    },
    { message: '身高应在50-250cm之间' }
  ),
  weight: z.string().min(1, '体重不能为空').refine(
    (val) => {
      const num = parseFloat(val);
      return !isNaN(num) && num >= 10 && num <= 200;
    },
    { message: '体重应在10-200kg之间' }
  ),
  vitalCapacity: z.string().optional(),
  standingJump: z.string().optional(),
  pullUps: z.string().optional(),
  sitUps: z.string().optional(),
  run50m: z.string().optional(),
  run800m: z.string().optional(),
  run1000m: z.string().optional(),
  sitAndReach: z.string().optional(),
});

type AssessmentFormData = z.infer<typeof assessmentSchema>;

const DataEntry = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [createdStudentId, setCreatedStudentId] = useState<string | null>(null);
  const [selectedGender, setSelectedGender] = useState<Gender | null>(null);
  const [calculatedBMI, setCalculatedBMI] = useState<{ bmi: number; category: string } | null>(null);
  const [showBatchImport, setShowBatchImport] = useState(false);

  const {
    register: registerStudent,
    handleSubmit: handleSubmitStudent,
    reset: resetStudent,
    watch: watchStudent,
    formState: { errors: studentErrors },
  } = useForm<StudentInfoFormData>({
    resolver: zodResolver(studentInfoSchema),
  });

  const {
    register: registerAssessment,
    handleSubmit: handleSubmitAssessment,
    reset: resetAssessment,
    watch: watchAssessment,
    formState: { errors: assessmentErrors },
  } = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentSchema),
  });

  // Watch gender from student form
  const watchedGender = watchStudent('gender');

  // Watch height and weight for BMI calculation
  const watchedHeight = watchAssessment('height');
  const watchedWeight = watchAssessment('weight');

  // Update selected gender when student form changes
  useEffect(() => {
    if (watchedGender) {
      setSelectedGender(watchedGender as Gender);
    }
  }, [watchedGender]);

  // Calculate BMI when height or weight changes
  useEffect(() => {
    if (watchedHeight && watchedWeight) {
      const height = parseFloat(watchedHeight);
      const weight = parseFloat(watchedWeight);
      
      if (!isNaN(height) && !isNaN(weight) && height > 0 && weight > 0) {
        const bmi = calculateBMI(weight, height);
        const category = getBMICategory(bmi);
        setCalculatedBMI({ bmi, category });
      } else {
        setCalculatedBMI(null);
      }
    } else {
      setCalculatedBMI(null);
    }
  }, [watchedHeight, watchedWeight]);

  const onSubmitStudent = async (data: StudentInfoFormData) => {
    setIsSubmitting(true);
    setSubmitMessage(null);

    try {
      const student = await studentService.createStudent({
        ...data,
        gender: data.gender as Gender,
      });
      setCreatedStudentId(student.id);
      setSubmitMessage({ type: 'success', text: '学生信息保存成功！现在可以录入体测数据。' });
    } catch (error: any) {
      setSubmitMessage({
        type: 'error',
        text: error.response?.data?.error?.message || '保存失败，请重试',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmitAssessment = async (data: AssessmentFormData) => {
    if (!createdStudentId) {
      setSubmitMessage({ type: 'error', text: '请先保存学生信息' });
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage(null);

    try {
      // Convert string values to numbers
      const assessmentData = {
        studentId: createdStudentId,
        semester: data.semester,
        testDate: data.testDate,
        height: parseFloat(data.height),
        weight: parseFloat(data.weight),
        vitalCapacity: data.vitalCapacity ? parseFloat(data.vitalCapacity) : undefined,
        standingJump: data.standingJump ? parseFloat(data.standingJump) : undefined,
        pullUps: data.pullUps ? parseInt(data.pullUps) : undefined,
        sitUps: data.sitUps ? parseInt(data.sitUps) : undefined,
        run50m: data.run50m ? parseFloat(data.run50m) : undefined,
        run800m: data.run800m ? parseFloat(data.run800m) : undefined,
        run1000m: data.run1000m ? parseFloat(data.run1000m) : undefined,
        sitAndReach: data.sitAndReach ? parseFloat(data.sitAndReach) : undefined,
      };

      const assessment = await assessmentService.createAssessment(assessmentData);
      setSubmitMessage({ 
        type: 'success', 
        text: `体测数据保存成功！BMI: ${assessment.bmi.toFixed(2)}, 总分: ${assessment.totalScore.toFixed(1)}, 等级: ${getGradeLabel(assessment.grade)}` 
      });
      resetAssessment();
      setCalculatedBMI(null);
    } catch (error: any) {
      setSubmitMessage({
        type: 'error',
        text: error.response?.data?.error?.message || '保存失败，请重试',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAll = () => {
    resetStudent();
    resetAssessment();
    setSubmitMessage(null);
    setCreatedStudentId(null);
    setSelectedGender(null);
    setCalculatedBMI(null);
  };

  const getGradeLabel = (grade: string) => {
    const labels: Record<string, string> = {
      EXCELLENT: '优秀',
      GOOD: '良好',
      PASS: '及格',
      FAIL: '不及格',
    };
    return labels[grade] || grade;
  };

  const getBMICategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      UNDERWEIGHT: '偏瘦',
      NORMAL: '正常',
      OVERWEIGHT: '超重',
      OBESE: '肥胖',
    };
    return labels[category] || category;
  };

  const genderOptions = [
    { value: '', label: '请选择性别' },
    { value: 'MALE', label: '男' },
    { value: 'FEMALE', label: '女' },
  ];

  return (
    <div>
      {/* Header with Batch Import Button */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">数据录入</h1>
        <Button
          variant="outline"
          onClick={() => setShowBatchImport(true)}
          icon="fa-upload"
        >
          批量导入
        </Button>
      </div>

      {/* Submit Message */}
      {submitMessage && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            submitMessage.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {submitMessage.text}
        </div>
      )}

      {/* Batch Import Modal */}
      {showBatchImport && (
        <BatchImport
          onClose={() => setShowBatchImport(false)}
          onSuccess={() => {
            setSubmitMessage({ type: 'success', text: '批量导入成功！' });
          }}
        />
      )}

      {/* Student Information Form */}
      <div className="bg-white rounded-lg shadow-card p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">学生基本信息</h2>

        <form onSubmit={handleSubmitStudent(onSubmitStudent)}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Student Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                学号 <span className="text-red-500">*</span>
              </label>
              <Input
                {...registerStudent('studentNo')}
                placeholder="请输入学号"
                error={studentErrors.studentNo?.message}
                disabled={!!createdStudentId}
              />
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                姓名 <span className="text-red-500">*</span>
              </label>
              <Input
                {...registerStudent('name')}
                placeholder="请输入姓名"
                error={studentErrors.name?.message}
                disabled={!!createdStudentId}
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                性别 <span className="text-red-500">*</span>
              </label>
              <Select
                {...registerStudent('gender')}
                options={genderOptions}
                error={studentErrors.gender?.message}
                disabled={!!createdStudentId}
              />
            </div>

            {/* Grade */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                年级 <span className="text-red-500">*</span>
              </label>
              <Input
                {...registerStudent('grade')}
                placeholder="请输入年级，如：一年级、初一、高二"
                error={studentErrors.grade?.message}
                disabled={!!createdStudentId}
              />
            </div>

            {/* Class */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                班级 <span className="text-red-500">*</span>
              </label>
              <Input
                {...registerStudent('class')}
                placeholder="请输入班级"
                error={studentErrors.class?.message}
                disabled={!!createdStudentId}
              />
            </div>

            {/* Birth Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                出生日期 <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                {...registerStudent('birthDate')}
                error={studentErrors.birthDate?.message}
                disabled={!!createdStudentId}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 mt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={handleResetAll}
              disabled={isSubmitting}
            >
              重置全部
            </Button>
            <Button type="submit" disabled={isSubmitting || !!createdStudentId}>
              {isSubmitting ? '保存中...' : createdStudentId ? '已保存' : '保存学生信息'}
            </Button>
          </div>
        </form>
      </div>

      {/* Assessment Data Form */}
      <div className="bg-white rounded-lg shadow-card p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">体质健康测试数据</h2>

        {!createdStudentId && (
          <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-lg mb-4">
            <i className="fa fa-info-circle mr-2"></i>
            请先保存学生基本信息后再录入体测数据
          </div>
        )}

        <form onSubmit={handleSubmitAssessment(onSubmitAssessment)}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Semester */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                学期 <span className="text-red-500">*</span>
              </label>
              <Input
                {...registerAssessment('semester')}
                placeholder="例如: 2024-1"
                error={assessmentErrors.semester?.message}
                disabled={!createdStudentId}
              />
            </div>

            {/* Test Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                测试日期 <span className="text-red-500">*</span>
              </label>
              <Input
                type="date"
                {...registerAssessment('testDate')}
                error={assessmentErrors.testDate?.message}
                disabled={!createdStudentId}
              />
            </div>

            {/* Height */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                身高 (cm) <span className="text-red-500">*</span>
              </label>
              <Input
                type="number"
                step="0.1"
                {...registerAssessment('height')}
                placeholder="请输入身高"
                error={assessmentErrors.height?.message}
                disabled={!createdStudentId}
              />
            </div>

            {/* Weight */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                体重 (kg) <span className="text-red-500">*</span>
              </label>
              <Input
                type="number"
                step="0.1"
                {...registerAssessment('weight')}
                placeholder="请输入体重"
                error={assessmentErrors.weight?.message}
                disabled={!createdStudentId}
              />
            </div>

            {/* BMI Display */}
            {calculatedBMI && (
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  BMI 计算结果
                </label>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="text-sm">
                    <span className="font-semibold text-blue-900">BMI: {calculatedBMI.bmi.toFixed(2)}</span>
                    <span className="ml-2 text-blue-700">({getBMICategoryLabel(calculatedBMI.category)})</span>
                  </div>
                </div>
              </div>
            )}

            {/* Vital Capacity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                肺活量 (ml)
              </label>
              <Input
                type="number"
                {...registerAssessment('vitalCapacity')}
                placeholder="请输入肺活量"
                error={assessmentErrors.vitalCapacity?.message}
                disabled={!createdStudentId}
              />
            </div>

            {/* 50m Run */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                50米跑 (秒)
              </label>
              <Input
                type="number"
                step="0.1"
                {...registerAssessment('run50m')}
                placeholder="请输入成绩"
                error={assessmentErrors.run50m?.message}
                disabled={!createdStudentId}
              />
            </div>

            {/* Standing Jump */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                立定跳远 (cm)
              </label>
              <Input
                type="number"
                step="0.1"
                {...registerAssessment('standingJump')}
                placeholder="请输入成绩"
                error={assessmentErrors.standingJump?.message}
                disabled={!createdStudentId}
              />
            </div>

            {/* Sit and Reach */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                坐位体前屈 (cm)
              </label>
              <Input
                type="number"
                step="0.1"
                {...registerAssessment('sitAndReach')}
                placeholder="请输入成绩"
                error={assessmentErrors.sitAndReach?.message}
                disabled={!createdStudentId}
              />
            </div>

            {/* Gender-specific fields */}
            {selectedGender === 'MALE' && (
              <>
                {/* Pull-ups (Male) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    引体向上 (次)
                  </label>
                  <Input
                    type="number"
                    {...registerAssessment('pullUps')}
                    placeholder="请输入次数"
                    error={assessmentErrors.pullUps?.message}
                    disabled={!createdStudentId}
                  />
                </div>

                {/* 1000m Run (Male) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    1000米跑 (秒)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    {...registerAssessment('run1000m')}
                    placeholder="请输入成绩"
                    error={assessmentErrors.run1000m?.message}
                    disabled={!createdStudentId}
                  />
                </div>
              </>
            )}

            {selectedGender === 'FEMALE' && (
              <>
                {/* Sit-ups (Female) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    一分钟仰卧起坐 (次)
                  </label>
                  <Input
                    type="number"
                    {...registerAssessment('sitUps')}
                    placeholder="请输入次数"
                    error={assessmentErrors.sitUps?.message}
                    disabled={!createdStudentId}
                  />
                </div>

                {/* 800m Run (Female) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    800米跑 (秒)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    {...registerAssessment('run800m')}
                    placeholder="请输入成绩"
                    error={assessmentErrors.run800m?.message}
                    disabled={!createdStudentId}
                  />
                </div>
              </>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 mt-6">
            <Button
              type="submit"
              disabled={isSubmitting || !createdStudentId}
            >
              {isSubmitting ? '保存中...' : '保存体测数据'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DataEntry;
