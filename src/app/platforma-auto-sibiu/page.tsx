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
  ARRIVAL_ANSWER, ARRIVAL_MINUTES, BASE_LOCALITY, JsonLd, PHONE_DISPLAY, PHONE_HREF, PRICE_ANSWER, PRICE_FROM_RON,
  breadcrumbJsonLd, faqJsonLd, pageMetadata, serviceJsonLd,
} from '@/lib/site';

const PATH = '/platforma-auto-sibiu';

export const metadata: Metadata = pageMetadata({
  path: PATH,
  title: 'Platformă Auto Sibiu Non-Stop | De la 150 lei',
  description: `Platformă auto în Sibiu pentru autoturisme și dube, zi și noapte. Încărcăm și mașini care nu pornesc. De la 150 lei. Sunați: 0742 916 370`,
});

// Vehicule: doar autoturisme și dube (confirmat 28.10.2026).
const faqItems = [
  { q: 'Cât costă o platformă auto în Sibiu?', a: PRICE_ANSWER },
  { q: 'În cât timp ajunge platforma?', a: ARRIVAL_ANSWER },
  {
    q: 'Ce mașini încap pe platformă?',
    a: 'Autoturisme și dube. Camioane, autocare sau utilaje nu transportăm. Spuneți-ne marca și modelul la telefon și vă confirmăm dacă vehiculul poate fi încărcat.',
  },
  {
    q: 'Puteți încărca o mașină care nu pornește sau are roțile blocate?',
    a: 'Da. Mașina se încarcă întreagă pe platformă, așa că nu trebuie să pornească. Spuneți-ne dinainte dacă roțile se învârt și dacă direcția este liberă, ca să știm cum o preluăm.',
  },
  {
    q: 'Pot chema platforma pentru altă zi, nu de urgență?',
    a: 'Da. Pentru un drum la service, la RAR sau pentru o mașină cumpărată din alt oraș stabilim la telefon ziua, ora și prețul.',
  },
];

const link = 'text-primary font-bold underline underline-offset-4';
const h2 = 'text-3xl font-bold mb-5 text-white uppercase font-headline';

export default function PlatformaAutoPage() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <JsonLd data={serviceJsonLd({ path: PATH, name: 'Platformă auto Sibiu', description: metadata.description as string, serviceType: 'Platformă auto pentru autoturisme și dube' })} />
      <JsonLd data={faqJsonLd(faqItems)} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Platformă Auto Sibiu', path: PATH }])} />

      <section className="pt-32 pb-16 bg-gradient-to-b from-secondary/20 to-background">
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-4xl">
            <h1 className="text-4xl md:text-6xl font-bold font-headline mb-6 uppercase tracking-tight">
              Platformă Auto Sibiu <span className="block text-primary">non-stop, de la {PRICE_FROM_RON} lei</span>
            </h1>
            <p className="text-xl text-white/85 mb-8 leading-relaxed">
              Aveți nevoie de o platformă în Sibiu? Pleacă din {BASE_LOCALITY} și ajunge de obicei în {ARRIVAL_MINUTES} de minute în oraș și până la A1.
              Transportăm autoturisme și dube, inclusiv mașini care nu mai pornesc.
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

      <QuickFacts title="Platformă auto Sibiu" />
      <PlatformPhotos />

      <section className="py-20 border-t border-border">
        <div className="max-w-3xl mx-auto px-4 space-y-12 text-white/85 text-lg leading-relaxed">
          <div>
            <h2 className={h2}>Când aveți nevoie de platformă</h2>
            <p className="mb-4">Pe platformă, mașina stă cu toate roțile sus și nu mai rulează pe drum. Este soluția potrivită când:</p>
            <ul className="list-disc pl-5 space-y-2">
              <li>mașina nu mai pornește sau s-a oprit în mers;</li>
              <li>roțile ori direcția sunt blocate;</li>
              <li>a fost avariată într-un accident și nu mai poate rula în siguranță;</li>
              <li>nu are voie să circule: este neînmatriculată sau are inspecția tehnică expirată;</li>
              <li>ați alimentat greșit și motorul nu trebuie pornit.</li>
            </ul>
          </div>

          <div>
            <h2 className={h2}>Ce să ne spuneți la telefon</h2>
            <ol className="list-decimal pl-5 space-y-2">
              <li>Unde este mașina și unde trebuie dusă.</li>
              <li>Marca și modelul și dacă este autoturism sau dubă.</li>
              <li>Dacă roțile se învârt și dacă volanul se poate roti.</li>
              <li>Dacă locul este greu accesibil: parcare subterană, curte îngustă, șanț.</li>
            </ol>
            <p className="mt-5">Cu aceste detalii vă putem spune prețul și timpul estimat înainte să plece platforma.</p>
          </div>

          <div>
            <h2 className={h2}>Urgență sau transport programat</h2>
            <p>
              Dacă ați rămas pe drum, sunați direct: preluăm apeluri zi și noapte. Vedeți cum decurge o{' '}
              <Link href="/tractari-auto-sibiu" className={link}>tractare auto în Sibiu</Link> sau ce faceți dacă sunteți pe autostradă, la{' '}
              <Link href="/tractari-autostrada-a1" className={link}>tractări pe A1</Link>. Dacă mașina poate aștepta, alegeți ziua și ora printr-un{' '}
              <Link href="/transport-auto-sibiu" className={link}>transport auto programat</Link>.
            </p>
          </div>

          <div>
            <h2 className="text-3xl font-bold mb-8 text-white uppercase font-headline">Întrebări despre platforma auto</h2>
            <FaqList items={faqItems} />
          </div>
        </div>
      </section>

      <Footer />
      <StickyCTA />
    </main>
  );
}
