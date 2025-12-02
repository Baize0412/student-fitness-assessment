import { Empty } from 'antd';

interface EmptyStateProps {
  description?: string;
  image?: React.ReactNode;
  action?: React.ReactNode;
}

/**
 * Consistent empty state component
 */
const EmptyState = ({ 
  description = '暂无数据', 
  image,
  action 
}: EmptyStateProps) => {
  return (
    <div className="flex items-center justify-center py-12">
      <Empty
        image={image || Empty.PRESENTED_IMAGE_SIMPLE}
        description={description}
      >
        {action}
      </Empty>
    </div>
  );
};

export default EmptyState;
