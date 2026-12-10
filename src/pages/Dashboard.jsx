import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { navForRole } from '@/config/nav';
import PageHeader from '@/components/PageHeader';

export default function Dashboard() {
  const { user } = useAuth();
  const sections = navForRole(user.role)
    .flatMap((g) => g.items)
    .filter((i) => i.hint);

  return (
    <>
      <PageHeader title={`Hola, ${user.name?.split(' ')[0] ?? ''}`} description="Elige una sección para empezar." />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map(({ to, label, hint, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex h-full items-start gap-3 rounded-lg border border-line bg-white p-4 hover:border-field"
            >
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-field" aria-hidden="true" />
              <span>
                <span className="block font-medium">{label}</span>
                <span className="mt-0.5 block text-sm text-mute">{hint}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
