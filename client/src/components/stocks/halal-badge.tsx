interface HalalBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export default function HalalBadge({ status, size = 'md' }: HalalBadgeProps) {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-2 py-0.5 text-xs';
      case 'md':
      default:
        return 'px-2.5 py-0.5 text-xs';
    }
  };

  const getStatusConfig = () => {
    switch (status) {
      case 'compliant':
        return {
          label: 'Halal',
          icon: 'fas fa-check-circle',
          className: 'halal-badge'
        };
      case 'non_compliant':
        return {
          label: 'Non-Halal',
          icon: 'fas fa-times-circle', 
          className: 'non-halal-badge'
        };
      case 'under_review':
        return {
          label: 'Review',
          icon: 'fas fa-exclamation-triangle',
          className: 'under-review-badge'
        };
      default:
        return {
          label: 'Unknown',
          icon: 'fas fa-question-circle',
          className: 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
        };
    }
  };

  const config = getStatusConfig();
  const sizeClasses = getSizeClasses();

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${config.className} ${sizeClasses}`}>
      <i className={`${config.icon} mr-1`}></i>
      {config.label}
    </span>
  );
}
