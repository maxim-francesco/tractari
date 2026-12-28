import type { Metadata } from 'next';

// Single source for the public origin. Live: apex and http redirect here.
export const SITE_HOST = 'www.tractarimasinisibiu.ro';
export const SITE_URL = `https://${SITE_HOST}`;
export const SITE_NAME = 'RDL Tractări Auto Sibiu';

export const CONSENT_COOKIE = 'cookie_consent';

export const BUSINESS_ID = `${SITE_URL}/#business`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const PHONE_E164 = '+40742916370';
export const PHONE_DISPLAY = '+40 742 916 370';
export const PHONE_HREF = `tel:${PHONE_E164}`;
export const WHATSAPP_URL = 'https://wa.me/40742916370';
// Profilul verificat „RDL Tractări Auto Sibiu” din Google Business Profile (CID).
export const GOOGLE_MAPS_URL = 'https://maps.google.com/?cid=11914490510479750594';

export const LEGAL_NAME = 'PISALTU MIHAI-ILIE P.F.A.';
export const CUI = '53773945';
export const REG_COM = 'F02/600/570007';

// Confirmed by the operator on 29.11.2026: the platform leaves from Rășinari, the price
// starts at 150 lei, the usual arrival time in Sibiu and up to the A1 is 20–30 minutes.
export const BASE_LOCALITY = 'Rășinari';
// Same address as on the Google Business Profile (set there on 29.11.2026).
export const BASE_STREET = 'Str. Sava P. Barcianu 49';
export const BASE_POSTAL_CODE = '557200';
export const PRICE_FROM_RON = 150;
export const ARRIVAL_MINUTES = '20–30';
export const AREA_SUMMARY = 'Sibiu și județul Sibiu, Autostrada A1, Valea Oltului (DN7)';
export const PRICE_ANSWER = `Prețul pornește de la ${PRICE_FROM_RON} lei și depinde de distanță, de tipul mașinii și de cât de greu se încarcă. Sunați la ${PHONE_DISPLAY}, spuneți-ne locația și destinația, iar prețul exact vi-l comunicăm înainte de plecarea platformei.`;
export const ARRIVAL_ANSWER = `De obicei ajungem în ${ARRIVAL_MINUTES} de minute în Sibiu și până la Autostrada A1; platforma pleacă din ${BASE_LOCALITY}. În afara acestei zone, timpul depinde de distanță și de trafic. Când sunați, vă spunem timpul estimat pentru locația dumneavoastră.`;

// Confirmed by the operator on 28.12.2026: winch, wheel dollies for broken wheels, invoice,
// no large loaded vans, and a partner workshop that also takes urgent repairs.
export const VEHICLES_ANSWER = 'Tractăm autoturisme și dube. O dubă mare și încărcată nu o putem duce, iar camioane, autocare sau utilaje nu tractăm. Spuneți-ne marca, modelul și dacă duba este încărcată, iar noi vă spunem pe loc dacă o putem lua.';
export const BLOCKED_WHEELS_ANSWER = 'Da. Avem troliu, cu care tragem mașina pe platformă, și cărucior pentru roți rupte. Spuneți-ne la telefon ce roată este afectată și dacă volanul se poate roti, ca să venim pregătiți.';
export const INVOICE_ANSWER = 'Da, emitem factură. Spuneți-ne când sunați dacă o doriți pe firmă și pregătiți datele de facturare.';
export const REPAIR_ANSWER = 'Colaborăm cu un service care lucrează și în regim de urgență. Dacă defecțiunea se poate rezolva în aceeași zi, plecați de acolo cu mașina reparată, pe roțile ei. Dacă nu, stabiliți cu service-ul ce urmează.';

// Service pages; each one declares a Service entity with the @id `<url>#service`.
export const SERVICE_PATHS = [
  '/tractari-auto-sibiu',
  '/tractari-autostrada-a1',
  '/platforma-auto-sibiu',
  '/asistenta-rutiera-sibiu',
  '/depanare-auto-sibiu',
  '/transport-auto-sibiu',
];

// TODO(confirmare operator): link real „Scrie o recenzie” din Google Business Profile.
// Cât timp e null, secțiunea de recenzii nu se afișează.
export const REVIEW_URL: string | null = null;

// Focus: județul Sibiu, Autostrada A1 (zona Sibiu) și Valea Oltului (DN7).
export const AREA_SERVED = [
  'Sibiu', 'Șelimbăr', 'Cisnădie', 'Rășinari', 'Cristian', 'Săliște', 'Avrig', 'Tălmaciu',
  'Boița', 'Ocna Sibiului', 'Miercurea Sibiului', 'Slimnic', 'Mediaș', 'Agnita', 'Dumbrăveni', 'Păltiniș',
  'Râmnicu Vâlcea', 'Călimănești', 'Căciulata', 'Brezoi',
];

// One form everywhere (canonical, og:url, sitemap, schema): no trailing slash,
// homepage = SITE_URL (Next.js renders the root canonical without the slash too).
export function absoluteUrl(path: string = '/'): string {
  if (path === '/' || path === '') return SITE_URL;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function whatsappUrl(text?: string): string {
  return text ? `${WHATSAPP_URL}?text=${encodeURIComponent(text)}` : WHATSAPP_URL;
}

type PageMetadataInput = {
  path: string;
  title: string;
  description?: string;
  noindex?: boolean;
  openGraphType?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
};

// Share image per page, prerendered by app/og/[key] (keys listed in lib/og.tsx).
export function ogImageUrl(path: string): string {
  const key = path === '/' || path === '' ? 'home' : path.replace(/^\//, '').replace(/\//g, '--');
  return absoluteUrl(`/og/${key}`);
}

// Self-canonical + og:url for indexable pages; noindex pages get neither.
export function pageMetadata({ path, title, description, noindex, openGraphType = 'website', publishedTime, modifiedTime }: PageMetadataInput): Metadata {
  if (noindex) {
    return {
      title,
      description,
      robots: { index: false, follow: true },
    };
  }
  const url = absoluteUrl(path);
  const image = { url: ogImageUrl(path), width: 1200, height: 630, alt: title, type: 'image/png' };
  return {
    title,
    description,
    alternates: { canonical: url },
    // A page-level openGraph object replaces the inherited one, so every field is set here.
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'ro_RO',
      type: openGraphType,
      images: [image],
      ...(openGraphType === 'article' && publishedTime ? { publishedTime, modifiedTime: modifiedTime ?? publishedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image.url],
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Acasă', path: '/' }, ...items].map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function serviceJsonLd({ path, name, description, serviceType }: { path: string; name: string; description: string; serviceType: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${absoluteUrl(path)}#service`,
    name,
    description,
    serviceType,
    url: absoluteUrl(path),
    provider: { '@id': BUSINESS_ID },
    areaServed: AREA_SERVED.map((name) => ({ '@type': 'City', name })),
  };
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
