import { ROLE_STYLES } from '../utils/constants';

interface Props {
  role: string;
}

export default function RoleBadge({ role }: Props) {
  const style = ROLE_STYLES[role as keyof typeof ROLE_STYLES] || 'bg-gray-100 text-gray-700';

  return (
    <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full ${style}`}>
      {role.toUpperCase()}
    </span>
  );
}
