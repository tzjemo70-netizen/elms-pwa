import { STATUS_STYLES } from '../utils/constants';

interface Props {
  status: string;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'sm' }: Props) {
  const style = STATUS_STYLES[status as keyof typeof STATUS_STYLES] || 'bg-gray-100 text-gray-700';
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';

  return (
    <span className={`inline-flex items-center font-medium rounded-full ${style} ${sizeClass}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
