# API 文档

学生体质健康评测系统 REST API 文档

## 基础信息

- **Base URL**: `http://localhost:3000/api`
- **Content-Type**: `application/json`
- **响应格式**: JSON

## 响应格式

### 成功响应

```json
{
  "success": true,
  "data": {},
  "message": "操作成功"
}
```

### 错误响应

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述",
    "details": {}
  }
}
```

## 学生管理 API

### 创建学生

**POST** `/students`

创建新的学生记录。

**请求体**:
```json
{
  "studentNo": "S000001",
  "name": "张三",
  "gender": "MALE",
  "birthDate": "2010-05-15T00:00:00.000Z",
  "grade": "五年级",
  "class": "1班"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "studentNo": "S000001",
    "name": "张三",
    "gender": "MALE",
    "birthDate": "2010-05-15T00:00:00.000Z",
    "grade": "五年级",
    "class": "1班",
    "createdAt": "2024-11-28T00:00:00.000Z",
    "updatedAt": "2024-11-28T00:00:00.000Z"
  },
  "message": "学生创建成功"
}
```

### 获取学生列表

**GET** `/students`

获取学生列表，支持分页和筛选。

**查询参数**:
- `page` (number, optional): 页码，默认 1
- `limit` (number, optional): 每页数量，默认 10
- `grade` (string, optional): 年级筛选
- `class` (string, optional): 班级筛选
- `gender` (string, optional): 性别筛选 (MALE/FEMALE)
- `search` (string, optional): 搜索关键词（姓名或学号）

**示例**: `/students?page=1&limit=10&grade=五年级&class=1班`

**响应**:
```json
{
  "success": true,
  "data": {
    "students": [
      {
        "id": "uuid",
        "studentNo": "S000001",
        "name": "张三",
        "gender": "MALE",
        "birthDate": "2010-05-15T00:00:00.000Z",
        "grade": "五年级",
        "class": "1班",
        "assessments": [
          {
            "id": "uuid",
            "semester": "2024-1",
            "testDate": "2024-09-15T00:00:00.000Z",
            "totalScore": 85.5,
            "grade": "GOOD"
          }
        ]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
}
```

### 获取学生详情

**GET** `/students/:id`

获取指定学生的详细信息，包括所有体测记录。

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "studentNo": "S000001",
    "name": "张三",
    "gender": "MALE",
    "birthDate": "2010-05-15T00:00:00.000Z",
    "grade": "五年级",
    "class": "1班",
    "assessments": [
      {
        "id": "uuid",
        "semester": "2024-1",
        "testDate": "2024-09-15T00:00:00.000Z",
        "height": 165.5,
        "weight": 55.0,
        "bmi": 20.1,
        "bmiCategory": "NORMAL",
        "totalScore": 85.5,
        "grade": "GOOD"
      }
    ]
  }
}
```

### 更新学生信息

**PUT** `/students/:id`

更新学生基础信息。

**请求体**:
```json
{
  "name": "张三",
  "grade": "六年级",
  "class": "2班"
}
```

### 删除学生

**DELETE** `/students/:id`

删除学生记录（级联删除所有体测记录）。

**响应**:
```json
{
  "success": true,
  "data": null,
  "message": "学生删除成功"
}
```

## 体测记录 API

### 创建体测记录

**POST** `/assessments`

为学生创建新的体测记录。

**请求体**:
```json
{
  "studentId": "uuid",
  "semester": "2024-1",
  "testDate": "2024-09-15T00:00:00.000Z",
  "height": 165.5,
  "weight": 55.0,
  "vitalCapacity": 3200,
  "standingJump": 210,
  "pullUps": 8,
  "run50m": 7.5,
  "run1000m": 240,
  "sitAndReach": 15.5
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "studentId": "uuid",
    "semester": "2024-1",
    "testDate": "2024-09-15T00:00:00.000Z",
    "height": 165.5,
    "weight": 55.0,
    "bmi": 20.1,
    "bmiCategory": "NORMAL",
    "totalScore": 85.5,
    "grade": "GOOD",
    "vitalCapacity": 3200,
    "standingJump": 210,
    "pullUps": 8,
    "run50m": 7.5,
    "run1000m": 240,
    "sitAndReach": 15.5
  },
  "message": "体测记录创建成功"
}
```

### 批量创建体测记录

**POST** `/assessments/batch`

批量导入多条体测记录。

**请求体**:
```json
{
  "assessments": [
    {
      "studentNo": "S000001",
      "semester": "2024-1",
      "testDate": "2024-09-15T00:00:00.000Z",
      "height": 165.5,
      "weight": 55.0,
      "vitalCapacity": 3200,
      "standingJump": 210,
      "pullUps": 8,
      "run50m": 7.5,
      "run1000m": 240,
      "sitAndReach": 15.5
    }
  ]
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "created": 1,
    "failed": 0,
    "errors": []
  },
  "message": "批量导入完成"
}
```

### 获取体测记录详情

**GET** `/assessments/:id`

获取指定体测记录的详细信息。

### 更新体测记录

**PUT** `/assessments/:id`

更新体测记录数据。

### 删除体测记录

**DELETE** `/assessments/:id`

删除指定的体测记录。

### 获取学生的所有体测记录

**GET** `/students/:id/assessments`

获取指定学生的所有体测记录。

**查询参数**:
- `semester` (string, optional): 学期筛选

## 仪表盘 API

### 获取仪表盘统计数据

**GET** `/dashboard/statistics`

获取仪表盘所需的所有统计数据。

**查询参数**:
- `semester` (string, optional): 学期筛选

**响应**:
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalStudents": 1234,
      "excellentRate": 25.5,
      "needImprovementCount": 123,
      "obesityRate": 8.5
    },
    "scoreDistribution": {
      "excellent": 315,
      "good": 456,
      "pass": 340,
      "fail": 123
    },
    "indicatorAverages": {
      "height": 165.5,
      "weight": 55.2,
      "vitalCapacity": 3150.5,
      "standingJump": 205.3,
      "run50m": 7.8,
      "sitAndReach": 14.2,
      "enduranceRun": 235.6
    },
    "bmiDistribution": {
      "underweight": 150,
      "normal": 900,
      "overweight": 134,
      "obese": 50
    },
    "trendData": [
      {
        "semester": "2023-1",
        "excellentRate": 23.5,
        "passRate": 85.2
      },
      {
        "semester": "2023-2",
        "excellentRate": 24.8,
        "passRate": 87.5
      },
      {
        "semester": "2024-1",
        "excellentRate": 25.5,
        "passRate": 90.1
      }
    ]
  }
}
```

## 数据分析 API

### 获取分析统计数据

**GET** `/analysis/statistics`

获取数据分析页面所需的统计数据，支持多维度筛选。

**查询参数**:
- `grade` (string, optional): 年级筛选
- `class` (string, optional): 班级筛选
- `gender` (string, optional): 性别筛选
- `startDate` (string, optional): 开始日期
- `endDate` (string, optional): 结束日期
- `semester` (string, optional): 学期筛选

**响应**:
```json
{
  "success": true,
  "data": {
    "indicatorAverages": {
      "height": 165.5,
      "weight": 55.2,
      "vitalCapacity": 3150.5,
      "standingJump": 205.3,
      "run50m": 7.8,
      "sitAndReach": 14.2,
      "enduranceRun": 235.6
    },
    "genderDistribution": {
      "male": 650,
      "female": 584
    },
    "bmiClassification": {
      "male": {
        "underweight": 75,
        "normal": 450,
        "overweight": 75,
        "obese": 50
      },
      "female": {
        "underweight": 75,
        "normal": 450,
        "overweight": 59,
        "obese": 0
      }
    },
    "gradeDistribution": {
      "male": {
        "excellent": 160,
        "good": 230,
        "pass": 180,
        "fail": 80
      },
      "female": {
        "excellent": 155,
        "good": 226,
        "pass": 160,
        "fail": 43
      }
    }
  }
}
```

### AI 智能分析

**POST** `/analysis/ai`

调用大模型 API 生成智能分析报告。

**请求体**:
```json
{
  "data": {
    "totalStudents": 1234,
    "averageScore": 78.5,
    "excellentRate": 25.5,
    "needImprovement": 123,
    "obesityRate": 8.5,
    "indicatorAverages": {
      "height": 165.5,
      "weight": 55.2,
      "bmi": 20.1
    }
  },
  "filters": {
    "grade": "五年级",
    "class": "1班"
  }
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "summary": "根据数据分析，该班级学生整体体质健康状况良好...",
    "keyFindings": [
      "优秀率达到25.5%，高于全校平均水平",
      "肥胖率为8.5%，需要关注",
      "耐力项目表现较弱，需要加强训练"
    ],
    "suggestions": [
      "增加有氧运动训练，提高耐力水平",
      "关注肥胖学生的饮食和运动习惯",
      "保持现有的训练强度，继续提升优秀率"
    ]
  }
}
```

## 报告生成 API

### 获取个人报告数据

**GET** `/reports/student/:studentId`

获取学生个人报告数据。

**查询参数**:
- `semester` (string, optional): 学期筛选

**响应**:
```json
{
  "success": true,
  "data": {
    "student": {
      "id": "uuid",
      "studentNo": "S000001",
      "name": "张三",
      "gender": "MALE",
      "grade": "五年级",
      "class": "1班"
    },
    "assessment": {
      "semester": "2024-1",
      "testDate": "2024-09-15T00:00:00.000Z",
      "totalScore": 85.5,
      "grade": "GOOD",
      "indicators": {
        "height": 165.5,
        "weight": 55.0,
        "bmi": 20.1,
        "vitalCapacity": 3200,
        "standingJump": 210,
        "run50m": 7.5,
        "run1000m": 240,
        "sitAndReach": 15.5
      }
    },
    "suggestions": [
      "继续保持良好的运动习惯",
      "加强耐力训练"
    ]
  }
}
```

### 获取班级报告数据

**GET** `/reports/class/:grade/:class`

获取班级报告数据。

### 获取年级报告数据

**GET** `/reports/grade/:grade`

获取年级报告数据。

## 系统设置 API

### 获取系统设置

**GET** `/settings`

获取当前系统设置。

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "schoolName": "示例学校",
    "academicYear": "2024-2025",
    "semester": "秋季",
    "scoringStandardVersion": "2014版"
  }
}
```

### 更新系统设置

**PUT** `/settings`

更新系统设置。

**请求体**:
```json
{
  "schoolName": "示例学校",
  "academicYear": "2024-2025",
  "semester": "秋季",
  "scoringStandardVersion": "2014版"
}
```

## 数据导出 API

### 导出学生数据

**POST** `/export/students`

导出学生数据为 Excel 文件。

**请求体**:
```json
{
  "filters": {
    "grade": "五年级",
    "class": "1班"
  }
}
```

**响应**: Excel 文件流

### 导出体测数据

**POST** `/export/assessments`

导出体测数据为 Excel 文件。

## 数据备份 API

### 创建数据备份

**POST** `/backup`

创建完整的数据库备份。

**响应**: 备份文件流

### 恢复数据备份

**POST** `/restore`

从备份文件恢复数据。

**请求**: multipart/form-data，包含备份文件

## 错误代码

| 错误代码 | 描述 |
|---------|------|
| `VALIDATION_ERROR` | 请求参数验证失败 |
| `STUDENT_NOT_FOUND` | 学生不存在 |
| `ASSESSMENT_NOT_FOUND` | 体测记录不存在 |
| `DUPLICATE_STUDENT_NO` | 学号已存在 |
| `DATABASE_ERROR` | 数据库操作失败 |
| `INTERNAL_ERROR` | 服务器内部错误 |
| `UNAUTHORIZED` | 未授权访问 |
| `FORBIDDEN` | 禁止访问 |

## 状态码

- `200 OK`: 请求成功
- `201 Created`: 资源创建成功
- `400 Bad Request`: 请求参数错误
- `404 Not Found`: 资源不存在
- `500 Internal Server Error`: 服务器错误

## 注意事项

1. 所有日期时间使用 ISO 8601 格式
2. 性别枚举值：`MALE` (男) / `FEMALE` (女)
3. BMI 分类：`UNDERWEIGHT` (偏瘦) / `NORMAL` (正常) / `OVERWEIGHT` (超重) / `OBESE` (肥胖)
4. 评分等级：`EXCELLENT` (优秀) / `GOOD` (良好) / `PASS` (及格) / `FAIL` (不及格)
5. 分页参数：`page` 从 1 开始，`limit` 最大值为 100

---

最后更新：2024-11-28
