import { type ButtonHTMLAttributes, type ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  children: ReactNode;
  icon?: string;
  loading?: boolean;
}

const Button = ({ 
  variant = 'primary', 
  children, 
  icon, 
  loading = false,
  className = '',
  disabled,
  ...props 
}: ButtonProps) => {
  const baseClasses = 'inline-flex items-center justify-center space-x-2 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    outline: 'btn-outline',
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <i className="fa fa-spinner fa-spin"></i>}
      {!loading && icon && <i className={`fa ${icon}`}></i>}
      <span>{children}</span>
    </button>
  );
};

export default Button;
