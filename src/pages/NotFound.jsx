import { Link } from 'react-router-dom';
import PageHeader from '@/components/PageHeader';

export default function NotFound() {
  return (
    <>
      <PageHeader title="Página no encontrada" description="La dirección no existe o fue movida." />
      <Link to="/" className="btn btn-ghost">Volver al inicio</Link>
    </>
  );
}
