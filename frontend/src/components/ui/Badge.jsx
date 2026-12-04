import { cn } from '@/utils/cn';

const variantClass = {
  success: 'badge-success',
  warning: 'badge-warning',
  danger:  'badge-danger',
  info:    'badge-info',
  neutral: 'badge-neutral',
};

const Badge = ({ children, variant = 'neutral', className }) => (
  <span className={cn(variantClass[variant], className)}>
    {children}
  </span>
);

export default Badge;
