import { LISTING_STATUS_MAP } from '@/utils/listingConstants';
import { cn } from '@/utils/cn';

const variantClass = {
  success: 'badge-success',
  warning: 'badge-warning',
  danger:  'badge-danger',
  info:    'badge-info',
  neutral: 'badge-neutral',
};

const StatusBadge = ({ status, className }) => {
  const { label, variant } = LISTING_STATUS_MAP[status] || {
    label: status, variant: 'neutral',
  };
  return (
    <span className={cn(variantClass[variant], className)}>
      {label}
    </span>
  );
};

export default StatusBadge;
