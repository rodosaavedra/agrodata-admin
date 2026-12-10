import PageHeader from '@/components/PageHeader';

/** Marcador de las secciones que se construyen en los siguientes pasos. */
export default function ComingSoon({ title, description }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <div className="rounded-lg border border-dashed border-line bg-white p-8 text-center text-sm text-mute">
        Esta sección todavía no está construida.
      </div>
    </>
  );
}
