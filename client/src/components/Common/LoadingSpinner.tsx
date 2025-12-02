import { Spin } from 'antd';

interface LoadingSpinnerProps {
  size?: 'small' | 'default' | 'large';
  tip?: string;
  fullScreen?: boolean;
}

/**
 * Consistent loading spinner component
 */
const LoadingSpinner = ({ 
  size = 'default', 
  tip = '加载中...', 
  fullScreen = false 
}: LoadingSpinnerProps) => {
  if (fullScreen) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spin size={size} tip={tip} />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      <Spin size={size} tip={tip} />
    </div>
  );
};

export default LoadingSpinner;
