import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

interface IndicatorRadarChartProps {
  data: {
    height: number;
    weight: number;
    vitalCapacity: number;
    standingJump: number;
    run50m: number;
    sitAndReach: number;
    enduranceRun: number;
  };
}

const IndicatorRadarChart = ({ data }: IndicatorRadarChartProps) => {
  // 将各项指标标准化到 0-100 的范围（这里简化处理，实际应根据标准值计算）
  const normalizeValue = (value: number, max: number) => {
    return Math.min((value / max) * 100, 100);
  };

  const chartData = {
    labels: ['身高', '体重', '肺活量', '立定跳远', '50米跑', '坐位体前屈', '耐力跑'],
    datasets: [
      {
        label: '平均完成度',
        data: [
          normalizeValue(data.height, 180),
          normalizeValue(data.weight, 80),
          normalizeValue(data.vitalCapacity, 5000),
          normalizeValue(data.standingJump, 250),
          normalizeValue(data.run50m, 10),
          normalizeValue(data.sitAndReach, 25),
          normalizeValue(data.enduranceRun, 300),
        ],
        backgroundColor: 'rgba(30, 136, 229, 0.2)',
        borderColor: '#1e88e5',
        borderWidth: 2,
        pointBackgroundColor: '#1e88e5',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#1e88e5',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        ticks: {
          stepSize: 20,
        },
      },
    },
  };

  return <Radar data={chartData} options={options} />;
};

export default IndicatorRadarChart;
