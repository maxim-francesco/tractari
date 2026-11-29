import { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import StickyCTA from '@/components/StickyCTA';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/politica-de-confidentialitate',
  title: 'Politică de Confidențialitate | RDL Tractări Auto Sibiu',
  noindex: true,
});

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen">
      <Navigation />
      
      <section className="pt-32 pb-16 bg-gradient-to-b from-secondary/20 to-background border-b border-border">
        <div className="max-w-4xl mx-auto px-4">
          <Button variant="ghost" className="mb-8 text-primary hover:text-primary/80 font-bold p-0" asChild>
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" /> Înapoi la pagina principală
            </Link>
          </Button>
          <h1 className="text-4xl md:text-5xl font-black font-headline mb-4 uppercase tracking-tighter">
            Politică de <span className="text-primary">Confidențialitate</span>
          </h1>
          <p className="text-muted-foreground font-bold">Ultima actualizare: Noiembrie 2026</p>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="max-w-4xl mx-auto px-4 prose prose-invert prose-orange max-w-none">
          <div className="space-y-8 text-muted-foreground text-lg leading-relaxed">
            <div>
              <h2 className="text-white text-2xl font-black uppercase mb-4">1. Cine suntem</h2>
              <p>
                Operatorul de date este <strong>PISALTU MIHAI-ILIE PERSOANĂ FIZICĂ AUTORIZATĂ</strong>, cu sediul în Sat Rășinari, Comuna Rășinari, Strada Sava P. Barcianu, Nr. 49, Județul Sibiu, CUI 53773945, Nr. Reg. Comerțului F02/600/570007.
              </p>
            </div>

            <div>
              <h2 className="text-white text-2xl font-black uppercase mb-4">2. Ce date colectăm</h2>
              <p>
                Colectăm datele pe care ni le furnizați direct atunci când solicitați serviciile noastre prin apel telefonic sau prin WhatsApp: nume, prenume, număr de telefon și locația vehiculului. Nu utilizăm formulare de contact pe acest website.
              </p>
            </div>

            <div>
              <h2 className="text-white text-2xl font-black uppercase mb-4">3. Scopul și temeiul colectării</h2>
              <p>
                Datele sunt colectate exclusiv pentru furnizarea serviciilor de tractare auto, asistență rutieră și transport auto solicitate de dumneavoastră. Temeiul legal este executarea unui contract (Art. 6 alin. 1 lit. b din GDPR), reprezentat de solicitarea serviciului.
              </p>
            </div>

            <div>
              <h2 className="text-white text-2xl font-black uppercase mb-4">4. Date despre vizitele de pe website</h2>
              <p>
                <strong>Măsurare cu acordul dumneavoastră.</strong> Dacă acceptați cookie-urile de măsurare, folosim Google Analytics 4 și Google Ads (furnizor: Google) pentru statistici despre pagini și pentru a afla dacă vizitele venite din reclame duc la apăsări pe butonul de apel. Detalii în Politica cookies.
              </p>
              <p className="mt-4">
                <strong>Jurnal pentru traficul din reclame.</strong> Când ajungeți pe site dintr-o reclamă Google, serverul înregistrează: identificatorul clicului din link (gclid, gbraid sau wbraid), adresa IP, tipul de browser și dispozitiv (user-agent), pagina de sosire, pagina de proveniență, țara, regiunea și orașul aproximate din IP și momentul vizitei.
                Dacă apăsați pe un buton de apel sau de WhatsApp, înregistrăm și această apăsare: momentul, pagina, butonul apăsat, adresa IP, tipul de browser și, dacă ați venit dintr-o reclamă, identificatorul clicului. Nu înregistrăm convorbirea și nici numărul dumneavoastră de telefon.
              </p>
              <p className="mt-4">
                Scopul este să știm câte vizite plătite ajung la un apel și să depistăm clicurile nevalide (repetate, automate sau făcute cu intenția de a ne produce pagube). Temeiul legal este interesul nostru legitim de a ne proteja bugetul de publicitate împotriva fraudei (Art. 6 alin. 1 lit. f din GDPR). Pentru acest jurnal se folosește un singur cookie tehnic, ads_logged, descris în Politica cookies; nu se salvează cookie-uri de urmărire.
              </p>
              <p className="mt-4">
                <strong>Clicuri repetate pe reclamă.</strong> Dacă de pe aceeași conexiune și din același browser se ajunge pe site din reclamă de mai multe ori în 7 zile, afișăm un mesaj care anunță că aceste clicuri sunt înregistrate. Recunoașterea se face după adresa IP și tipul de browser. Clicurile nevalide pot fi raportate la Google, împreună cu datele de mai sus, pentru verificare și pentru restituirea costului lor. Dacă depunem o plângere pentru fraudă, datele pot fi puse la dispoziția poliției și a instanțelor.
              </p>
              {/* TODO(confirmare operator + verificare juridică): durata exactă de păstrare a jurnalului (acum nu există o ștergere automată) și formularea temeiului legal. */}
              <p className="mt-4">
                Datele sunt păstrate într-o bază de date găzduită de un furnizor de servicii cloud și sunt accesibile doar operatorului și persoanelor care administrează site-ul și reclamele în numele lui. Le păstrăm cât este necesar pentru verificarea traficului publicitar și pentru eventualele demersuri legate de clicurile nevalide, apoi le ștergem.
              </p>
            </div>

            <div>
              <h2 className="text-white text-2xl font-black uppercase mb-4">5. Drepturile dumneavoastră</h2>
              <p>
                Conform Regulamentului GDPR, beneficiați de dreptul de acces la date, dreptul de rectificare, dreptul de ștergere („dreptul de a fi uitat”), dreptul la restricționarea prelucrării și dreptul de opoziție, inclusiv față de prelucrările făcute în temeiul interesului legitim (jurnalul descris la punctul 4). Pentru exercitarea acestor drepturi, ne puteți contacta la numărul de telefon +40 742 916 370. Aveți și dreptul de a depune o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP).
              </p>
            </div>

            <div>
              <h2 className="text-white text-2xl font-black uppercase mb-4">6. Destinatari și securitate</h2>
              <p>
                Nu vindem datele dumneavoastră. Datele despre vizite ajung la furnizorii tehnici menționați mai sus (Google pentru măsurare, furnizorul de găzduire și cel al bazei de date). Datele din jurnalul pentru traficul din reclame pot ajunge la Google, când cerem verificarea unor clicuri nevalide, și la autorități, în cazul unei plângeri. Datele comunicate la telefon sau pe WhatsApp sunt folosite doar pentru intervenția solicitată.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <StickyCTA />
    </main>
  );
}
