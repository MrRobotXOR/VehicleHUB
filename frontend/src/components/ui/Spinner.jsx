import { cn } from '@/utils/cn';

const Spinner = ({ size = 'md', className }) => {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-6 w-6 border-2',
    lg: 'h-8 w-8 border-[3px]',
  };

  return (
    <span
      className={cn(
        'inline-block rounded-full border-neutral-300 border-t-brand-600 animate-spin',
        sizes[size],
        className
      )}
      role="status"
      aria-label="Loading"
    />
  );
};

export default Spinner;
