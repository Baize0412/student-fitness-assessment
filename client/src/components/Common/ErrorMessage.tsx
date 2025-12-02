import { Alert } from 'antd';

interface ErrorMessageProps {
  message: string;
  description?: string;
  onRetry?: () => void;
  showIcon?: boolean;
}

/**
 * Consistent error message component
 */
const ErrorMessage = ({ 
  message, 
  description, 
  onRetry,
  showIcon = true 
}: ErrorMessageProps) => {
  return (
    <div className="py-8">
      <Alert
        message={message}
        description={description}
        type="error"
        showIcon={showIcon}
        action={
          onRetry && (
            <button
              onClick={onRetry}
              className="bg-white border border-danger text-danger rounded-lg px-4 py-2 hover:bg-red-50 transition-colors"
            >
              重试
            </button>
          )
        }
      />
    </div>
  );
};

export default ErrorMessage;
