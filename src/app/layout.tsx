import type {Metadata} from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import CallClickTracker from '@/components/CallClickTracker';
import ConsentBanner from '@/components/ConsentBanner';
import ForwardingNumber from '@/components/ForwardingNumber';
import RepeatClickNotice from '@/components/RepeatClickNotice';
import {
  AREA_SERVED, BASE_LOCALITY, BASE_POSTAL_CODE, BASE_STREET, BUSINESS_ID, CONSENT_COOKIE, CUI, GOOGLE_MAPS_URL, JsonLd, LEGAL_NAME, PHONE_DISPLAY, PHONE_E164,
  PRICE_FROM_RON, SERVICE_PATHS, SITE_HOST, SITE_NAME, SITE_URL, WEBSITE_ID, absoluteUrl, ogImageUrl,
} from '@/lib/site';

const GA_MEASUREMENT_ID = 'G-XYEP1TJYMQ';
// Google Ads „Apel de pe site (număr Google)”. AW-18256093286 itself already loads
// through the GA4 Google tag, so only the website-call config is added here.
const ADS_WEBSITE_CALL = 'AW-18256093286/q1RQCKjGkrAdEObAl4FE';

// Hosts of AI assistants that send visitors (as referrer or utm_source), escaped for a RegExp.
const AI_REFERRERS = [
  'chatgpt.com', 'chat.openai.com', 'perplexity.ai', 'claude.ai', 'gemini.google.com',
  'copilot.microsoft.com', 'chat.mistral.ai', 'chat.deepseek.com', 'grok.com', 'meta.ai', 'you.com',
].map((host) => host.replace(/\./g, '\\.')).join('|');

const inter = Inter({
  // latin-ext carries ă, â, î, ș, ț: without it the Romanian text is repainted when the
  // second font file arrives, which delays the largest paint.
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-inter',
});

// No global canonical/og:url here: each page sets its own (see pageMetadata in lib/site).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Tractări Auto Sibiu Non-Stop | Platformă Auto și Asistență',
  description: 'Tractări auto Sibiu non-stop pe platformă, și pe Autostrada A1. De la 150 lei, sosire de obicei în 20–30 de minute. Sunați: 0742 916 370',
  robots: {
    index: true,
    follow: true,
  },
  // Fallback for pages without pageMetadata (e.g. noindex legal pages).
  openGraph: {
    siteName: SITE_NAME,
    locale: 'ro_RO',
    type: 'website',
    images: [{ url: ogImageUrl('/'), width: 1200, height: 630, alt: SITE_NAME, type: 'image/png' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: [ogImageUrl('/')],
  },
};

// gtag.js loads for production builds, but not for Vercel preview deployments.
const loadGoogleTag = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV === 'production'
  : process.env.NODE_ENV === 'production';

// Consent Mode v2: everything denied until the visitor chooses. `config` runs only
// on the production host, so localhost / preview hosts never send hits.
const googleTagBootstrap = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {
  ad_storage: 'denied',
  analytics_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  wait_for_update: 500
});
try {
  if (/(?:^|; )${CONSENT_COOKIE}=granted/.test(document.cookie)) {
    gtag('consent', 'update', {
      ad_storage: 'granted',
      analytics_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted'
    });
  }
} catch (e) {}
if (location.hostname === '${SITE_HOST}') {
  gtag('js', new Date());
  gtag('config', '${GA_MEASUREMENT_ID}');
  // Google swaps in a forwarding number for ad visitors; ForwardingNumber puts it on the page.
  gtag('config', '${ADS_WEBSITE_CALL}', {
    phone_conversion_number: '${PHONE_DISPLAY}',
    phone_conversion_callback: function (formatted, mobile) {
      window.__gfn = { display: formatted, dial: mobile || formatted };
      window.dispatchEvent(new Event('gfn'));
    }
  });
  // Visits that arrive from an AI assistant get their own GA4 event (ai_referral),
  // so AI traffic and its calls can be reported separately from other referrals.
  try {
    var aiRef = (document.referrer.match(/^https?:\\/\\/(?:[a-z0-9-]+\\.)*(${AI_REFERRERS})(?:\\/|$)/i) || [])[1]
      || (location.search.match(/[?&]utm_source=(${AI_REFERRERS})(?:&|$)/i) || [])[1];
    if (aiRef) gtag('event', 'ai_referral', { ai_source: aiRef.toLowerCase() });
  } catch (e) {}
}
`;

// gtag.js (~200 KB) competes with the first paint on phones. Visitors who already accepted
// cookies get it at once (the forwarding number and conversions need it); for everyone else
// it waits for the first interaction or 2 s after load. gtag() calls queue in dataLayer
// until then, so no event is lost while the page stays open.
const googleTagLoader = `
(function () {
  var loaded = false;
  var events = ['pointerdown', 'touchstart', 'keydown', 'scroll'];
  function load() {
    if (loaded) return;
    loaded = true;
    events.forEach(function (name) { window.removeEventListener(name, load, true); });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}';
    document.head.appendChild(script);
  }
  if (/(?:^|; )${CONSENT_COOKIE}=granted/.test(document.cookie)) { load(); return; }
  events.forEach(function (name) { window.addEventListener(name, load, { capture: true, passive: true }); });
  function afterLoad() { setTimeout(load, 2000); }
  if (document.readyState === 'complete') afterLoad(); else window.addEventListener('load', afterLoad);
})();
`;

// Operatorul a confirmat pe 29.11.2026 punctul de plecare (Rășinari), prețul de pornire
// și timpul obișnuit de sosire, apoi și adresa completă (aceeași ca pe profilul Google).
const siteGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'AutomotiveBusiness',
      '@id': BUSINESS_ID,
      name: SITE_NAME,
      // The name people see in the domain; helps tie the brand to the site as one entity.
      alternateName: ['Tractări Mașini Sibiu', 'RDL Tractări'],
      legalName: LEGAL_NAME,
      taxID: CUI,
      description: 'Tractări auto pe platformă și asistență rutieră pentru autoturisme și dube în Sibiu, în județul Sibiu, pe Autostrada A1 în zona Sibiu și pe Valea Oltului (DN7). Apeluri preluate non-stop.',
      url: absoluteUrl('/'),
      logo: absoluteUrl('/icon'),
      image: ogImageUrl('/'),
      telephone: PHONE_E164,
      priceRange: `de la ${PRICE_FROM_RON} lei`,
      hasMap: GOOGLE_MAPS_URL,
      sameAs: [GOOGLE_MAPS_URL],
      address: {
        '@type': 'PostalAddress',
        streetAddress: BASE_STREET,
        postalCode: BASE_POSTAL_CODE,
        addressLocality: BASE_LOCALITY,
        addressRegion: 'Sibiu',
        addressCountry: 'RO',
      },
      areaServed: AREA_SERVED.map((name) => ({ '@type': 'City', name })),
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '00:00',
        closes: '23:59',
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: PHONE_E164,
        contactType: 'customer service',
        availableLanguage: 'ro',
        hoursAvailable: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '00:00',
          closes: '23:59',
        },
      },
      // Links the business to the Service entities declared on each service page.
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Servicii de tractări și asistență rutieră',
        itemListElement: SERVICE_PATHS.map((path) => ({
          '@type': 'Offer',
          itemOffered: { '@id': `${absoluteUrl(path)}#service` },
        })),
      },
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: absoluteUrl('/'),
      name: SITE_NAME,
      alternateName: 'Tractări Mașini Sibiu',
      inLanguage: 'ro-RO',
      publisher: { '@id': BUSINESS_ID },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ro" className={`scroll-smooth ${inter.variable}`} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#FF6B00" />
        <script dangerouslySetInnerHTML={{ __html: googleTagBootstrap }} />
        {loadGoogleTag && <script dangerouslySetInnerHTML={{ __html: googleTagLoader }} />}
        <JsonLd data={siteGraph} />
      </head>
      <body className="font-body antialiased bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
        <CallClickTracker />
        <ForwardingNumber />
        {children}
        <ConsentBanner />
        <RepeatClickNotice />
      </body>
    </html>
  );
}
