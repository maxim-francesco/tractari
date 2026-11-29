import Image from 'next/image';
import lateral from '@/assets/platforma-auto-sibiu-lateral.webp';
import fata from '@/assets/platforma-auto-sibiu-fata.webp';

// Real photos of the tow platform. Kept below the first screen and lazy-loaded (the
// next/image default), with intrinsic sizes from the static imports, so they add no layout
// shift and never become the largest paint of the page. Served as WebP in device widths.
export default function PlatformPhotos() {
  return (
    <section className="py-16 bg-background border-t border-border" aria-labelledby="platform-photos-title">
      <div className="max-w-5xl mx-auto px-4">
        <h2 id="platform-photos-title" className="text-2xl md:text-3xl font-black uppercase font-headline tracking-tight text-white mb-3">
          Platforma <span className="text-primary">cu care venim</span>
        </h2>
        <p className="text-white/80 text-lg mb-8 max-w-3xl">
          Autoutilitară cu platformă pentru autoturisme și dube. Fotografii reale, nu imagini de catalog.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <figure className="md:col-span-2 overflow-hidden rounded-2xl border border-border">
            <Image
              src={lateral}
              alt="Platformă auto pentru tractări în Sibiu, văzută din lateral – RDL Tractări Auto Sibiu"
              sizes="(min-width: 1024px) 660px, (min-width: 768px) 64vw, 100vw"
              className="h-full w-full object-cover"
            />
          </figure>
          <figure className="overflow-hidden rounded-2xl border border-border">
            <Image
              src={fata}
              alt="Autoutilitara cu platformă RDL Tractări Auto Sibiu, văzută din față"
              sizes="(min-width: 1024px) 330px, (min-width: 768px) 32vw, 100vw"
              className="h-full w-full object-cover"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
