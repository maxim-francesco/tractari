import { AREA_SUMMARY, ARRIVAL_MINUTES, BASE_LOCALITY, BASE_STREET, GOOGLE_MAPS_URL, PHONE_DISPLAY, PHONE_HREF, PRICE_FROM_RON } from '@/lib/site';

// The facts a driver (and an AI answer) needs first, as plain text: phone, where the
// platform leaves from, usual arrival time, starting price. Values confirmed by the operator.
export default function QuickFacts({ title = 'Tractare auto Sibiu' }: { title?: string }) {
  const label = 'text-sm font-bold uppercase tracking-wider text-white/70';
  const value = 'mt-1 text-lg font-bold text-white';
  return (
    <section className="py-12 bg-background border-b border-border" aria-labelledby="quick-facts-title">
      <div className="max-w-4xl mx-auto px-4">
        <h2 id="quick-facts-title" className="text-2xl md:text-3xl font-black uppercase font-headline tracking-tight text-white mb-6">
          {title}, <span className="text-primary">pe scurt</span>
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-5">
          <div>
            <dt className={label}>Telefon</dt>
            <dd className={value}>
              <a href={PHONE_HREF} data-cta="quick-facts" className="text-primary underline">{PHONE_DISPLAY}</a>, non-stop
            </dd>
          </div>
          <div>
            <dt className={label}>Timp de sosire</dt>
            <dd className={value}>De obicei {ARRIVAL_MINUTES} de minute în Sibiu și până la Autostrada A1</dd>
          </div>
          <div>
            <dt className={label}>Preț tractare</dt>
            <dd className={value}>De la {PRICE_FROM_RON} lei; prețul exact îl aflați la telefon, înainte de plecare</dd>
          </div>
          <div>
            <dt className={label}>Punct de plecare</dt>
            <dd className={value}>{BASE_STREET}, {BASE_LOCALITY}, județul Sibiu</dd>
          </div>
          <div>
            <dt className={label}>Vehicule</dt>
            <dd className={value}>Autoturisme și dube, fără dube mari încărcate</dd>
          </div>
          <div>
            <dt className={label}>Echipare</dt>
            <dd className={value}>Troliu și cărucior pentru roți blocate sau rupte</dd>
          </div>
          <div>
            <dt className={label}>Factură</dt>
            <dd className={value}>Da, emitem factură</dd>
          </div>
          <div>
            <dt className={label}>Zonă</dt>
            <dd className={value}>{AREA_SUMMARY}</dd>
          </div>
          <div>
            <dt className={label}>Recenzii</dt>
            <dd className={value}>
              <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener" className="text-primary underline">Profilul nostru pe Google</a>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
