type SuccessPageProps = {
  params: {
    orderId: string;
  };
};

export default function OrderSuccessPage({ params }: SuccessPageProps) {
  return (
    <main className="page-shell">
      <div className="mx-auto flex min-h-[80vh] max-w-2xl items-center">
        <section className="panel w-full rounded-[2rem] border px-6 py-10 text-center sm:px-10">
          <span className="eyebrow">Bestellung angekommen</span>
          <h1 className="display-title mt-6 text-4xl font-semibold text-slate-900">
            Danke fuer deine Bestellung.
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Deine Bestellnummer ist
          </p>
          <p className="mt-3 text-5xl font-bold tracking-tight text-brand-clay">
            #{params.orderId}
          </p>
          <p className="mt-6 text-sm leading-6 text-slate-500">
            Bitte merke dir die Nummer fuer Rueckfragen bei der Abholung.
          </p>
          <a
            className="mt-8 inline-flex rounded-full bg-brand-clay px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-clay/90"
            href="/order"
          >
            Weitere Bestellung erfassen
          </a>
        </section>
      </div>
    </main>
  );
}
