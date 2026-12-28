import { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import StickyCTA from '@/components/StickyCTA';
import FaqList from '@/components/FaqList';
import QuickFacts from '@/components/QuickFacts';
import PlatformPhotos from '@/components/PlatformPhotos';
import { Button } from '@/components/ui/button';
import { Phone } from 'lucide-react';
import Link from 'next/link';
import {
  ARRIVAL_ANSWER, ARRIVAL_MINUTES, BASE_LOCALITY, REPAIR_ANSWER, VEHICLES_ANSWER, JsonLd, PHONE_DISPLAY, PHONE_HREF, PRICE_ANSWER, PRICE_FROM_RON,
  breadcrumbJsonLd, faqJsonLd, pageMetadata, serviceJsonLd,
} from '@/lib/site';

const PATH = '/tractari-autostrada-a1';

export const metadata: Metadata = pageMetadata({
  path: PATH,
  title: 'Tractări Auto A1 Sibiu Non-Stop | Platformă pe Autostradă',
  description: `Tractări auto pe Autostrada A1 în zona Sibiu, non-stop, pe platformă. De obicei ajungem în 20–30 de minute. De la 150 lei. Sunați: 0742 916 370`,
});

const faqItems = [
  { q: 'În cât timp ajungeți pe Autostrada A1?', a: ARRIVAL_ANSWER },
  { q: 'Cât costă o tractare auto pe A1?', a: PRICE_ANSWER },
  {
    q: 'Tractați și dube pe autostradă?',
    a: VEHICLES_ANSWER,
  },
  { q: 'Sunt în drum spre altă localitate. Poate fi reparată mașina în aceeași zi?', a: REPAIR_ANSWER },
  {
    q: 'Ce vă spun când sun de pe autostradă?',
    a: 'Sensul de mers (spre Sebeș și Deva sau spre Boița), kilometrul sau cel mai apropiat reper (ieșire, nod rutier, parcare), marca și modelul mașinii și ce s-a întâmplat: nu pornește, pană, accident.',
  },
  {
    q: 'Veniți pe A1 și noaptea sau în weekend?',
    a: 'Da. Preluăm apeluri non-stop, inclusiv noaptea, în weekend și de sărbători.',
  },
];

export default function TractariA1Page() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <JsonLd data={serviceJsonLd({ path: PATH, name: 'Tractări auto pe Autostrada A1', description: metadata.description as string, serviceType: 'Tractare auto pe autostradă' })} />
      <JsonLd data={faqJsonLd(faqItems)} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Tractări Autostrada A1', path: PATH }])} />

      <section className="pt-32 pb-16 bg-gradient-to-b from-secondary/20 to-background">
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-4xl">
            <h1 className="text-4xl md:text-6xl font-bold font-headline mb-6 uppercase tracking-tight">
              Tractări Auto pe Autostrada A1 <span className="block text-primary">zona Sibiu, non-stop</span>
            </h1>
            <p className="text-xl text-white/85 mb-8 leading-relaxed">
              Ați rămas în pană pe A1 lângă Sibiu? Platforma pleacă din {BASE_LOCALITY} și ajunge de obicei în {ARRIVAL_MINUTES} de minute până la
              autostradă. Tractăm autoturisme și dube, zi și noapte. Prețul pornește de la {PRICE_FROM_RON} lei și îl aflați la telefon, înainte de plecare.
            </p>
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-auto min-h-14 py-3 whitespace-normal max-w-full px-6 sm:px-8 rounded-xl text-lg shadow-xl" asChild>
              <a href={PHONE_HREF} data-cta="service-hero">
                <Phone className="w-5 h-5 mr-3" aria-hidden="true" />
                SUNĂ ACUM: {PHONE_DISPLAY}
              </a>
            </Button>
          </div>
        </div>
      </section>

      <QuickFacts title="Tractări auto pe A1" />

      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 space-y-12 text-white/85 text-lg leading-relaxed">
          <div>
            <h2 className="text-3xl font-bold mb-5 text-white uppercase font-headline">Ce faceți până ajunge platforma</h2>
            <ol className="list-decimal pl-5 space-y-2">
              <li>Opriți pe banda de urgență, cât mai la dreapta, și porniți luminile de avarie.</li>
              <li>Îmbrăcați vesta reflectorizantă înainte să coborâți.</li>
              <li>Ieșiți din mașină prin dreapta, cu toți pasagerii, și așteptați în spatele parapetului.</li>
              <li>Puneți triunghiul reflectorizant în spatele mașinii doar dacă puteți ajunge acolo în siguranță.</li>
              <li>Sunați la {PHONE_DISPLAY} și spuneți-ne sensul de mers și kilometrul sau cel mai apropiat reper.</li>
            </ol>
            <p className="mt-5">
              Dacă sunt persoane rănite sau mașina a rămas pe o bandă de circulație, sunați întâi la 112. Mai multe sfaturi găsiți în articolul{' '}
              <Link href="/blog/ce-faci-cand-ramai-in-pana-pe-autostrada" className="text-primary font-bold underline underline-offset-4">ce faci când rămâi în pană pe autostradă</Link>.
            </p>
          </div>

          <div>
            <h2 className="text-3xl font-bold mb-5 text-white uppercase font-headline">Unde intervenim pe A1</h2>
            <p>
              Intervenim pe Autostrada A1 în zona Sibiu, pe ambele sensuri: în dreptul localităților Săliște, Cristian, Sibiu, Șelimbăr, Tălmaciu și Boița.
              Pentru alte porțiuni de autostradă, sunați și vă spunem dacă putem ajunge și în cât timp.
            </p>
          </div>

          <div>
            <h2 className="text-3xl font-bold mb-5 text-white uppercase font-headline">Cum decurge o tractare pe autostradă</h2>
            <p>
              Pe autostradă, mașina se încarcă pe platformă și se duce la service, acasă sau la adresa indicată de dumneavoastră. La telefon stabilim
              destinația și vă spunem prețul și timpul estimat de sosire, înainte să plece platforma. Aceleași condiții ca la orice{' '}
              <Link href="/tractari-auto-sibiu" className="text-primary font-bold underline underline-offset-4">tractare auto în Sibiu</Link>.
            </p>
          </div>

          <div>
            <h2 className="text-3xl font-bold mb-5 text-white uppercase font-headline">Cât costă o tractare pe A1</h2>
            <p>{PRICE_ANSWER}</p>
            <p className="mt-4">
              Detalii despre cum se formează prețul: <Link href="/blog/cat-costa-o-tractare-auto-in-sibiu" className="text-primary font-bold underline underline-offset-4">cât costă o tractare auto în Sibiu</Link>.
            </p>
          </div>

          <div>
            <h2 className="text-3xl font-bold mb-8 text-white uppercase font-headline">Întrebări despre tractări pe A1</h2>
            <FaqList items={faqItems} />
          </div>

          <div className="pt-10 border-t border-border flex flex-col md:flex-row justify-center items-center gap-8">
            <p className="font-bold uppercase tracking-widest text-sm text-white/70">Alte servicii:</p>
            <div className="flex flex-wrap justify-center gap-8">
              <Link href="/tractari-auto-sibiu" className="text-primary font-bold hover:underline">Tractări auto Sibiu</Link>
              <Link href="/platforma-auto-sibiu" className="text-primary font-bold hover:underline">Platformă auto Sibiu</Link>
              <Link href="/asistenta-rutiera-sibiu" className="text-primary font-bold hover:underline">Asistență rutieră</Link>
              <Link href="/depanare-auto-sibiu" className="text-primary font-bold hover:underline">Depanare auto</Link>
            </div>
          </div>
        </div>
      </section>

      <PlatformPhotos />

      <Footer />
      <StickyCTA />
    </main>
  );
}
