import { Link } from 'react-router-dom';
import PageHeader from '@/components/PageHeader';

export default function Forbidden() {
  return (
    <>
      <PageHeader title="Sin permiso" description="Tu rol no puede abrir esta sección. Pide acceso a un administrador." />
      <Link to="/" className="btn btn-ghost">Volver al inicio</Link>
    </>
  );
}
