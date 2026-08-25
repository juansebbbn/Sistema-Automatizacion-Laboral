import Link from "next/link";

// Plataformas de ofertas (ver backend/.../ofertas/fuentes/*Cliente.java — mismos valores que
// PLATAFORMAS en components/ofertas/PanelBusquedaOfertas.tsx) más LinkedIn, que no es una fuente
// de ofertas del motor de búsqueda pero sí la plataforma central de la marca personal (auditor de
// perfil, contenido, networking). Los logos son los reales de cada plataforma, bajados de sus
// propios sitios y guardados en public/logos-plataformas/. Arbeitnow queda afuera: no tiene un
// isotipo propio, solo el wordmark completo ("arbeitnow" en texto) o un favicon genérico sin
// identidad de marca — ninguno de los dos funciona como "logo chico" junto al resto.
const PLATAFORMAS = [
  { nombre: "LinkedIn", archivo: "linkedin.png", url: "https://www.linkedin.com" },
  { nombre: "RemoteOK", archivo: "remoteok.png", url: "https://remoteok.com" },
  { nombre: "Get on Board", archivo: "getonboard.svg", url: "https://www.getonbrd.com" },
  { nombre: "Torre.ai", archivo: "torre.png", url: "https://torre.ai" },
  { nombre: "Adzuna", archivo: "adzuna.png", url: "https://www.adzuna.com" },
  { nombre: "Jooble", archivo: "jooble.png", url: "https://jooble.org" },
];

// CAMBIOS.md (20/08/2026): "/" pasa a ser el landing público — la primera pantalla del sistema,
// antes del login. proxy.ts ya redirige a cualquier usuario con sesión activa hacia /onboarding
// antes de que esta página llegue a renderizar, así que acá adentro no hace falta ningún chequeo
// de auth propio: quien la ve siempre es un visitante sin loguear (mismo supuesto que /login y
// /registro, que tampoco repiten esa validación).
//
// Adaptado de una referencia visual que pasó el usuario (landing de "Ballance", un producto de
// pagos): mismo tipo de composición (eyebrow + headline grande + subcopy + dos CTA + espacio para
// imagen) pero sin su logo ni su menú, con copy real del sistema y la paleta "Azul Trayectoria"
// (documentacion/DISENO.md) en vez del navy+naranja original. El espacio donde iba la foto queda
// vacío a propósito — está pendiente de una imagen propia.
export default function PaginaLanding() {
  return (
    <section className="landing-hero flex min-h-screen flex-col items-center px-6 pb-16 pt-8">
      <div className="flex w-full max-w-5xl justify-end">
        <Link
          href="/login"
          className="rounded-md px-3 py-1.5 font-data text-xs font-medium uppercase tracking-wide text-white/80 transition-colors hover:text-white"
        >
          Iniciar sesión →
        </Link>
      </div>

      <div className="mt-14 flex flex-col items-center sm:mt-20">
        <span className="mb-10 inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/8 px-4 py-2 font-data text-[11px] font-medium uppercase tracking-wider text-white/85">
          ● Marca personal &amp; búsqueda de empleo
        </span>

        <h1 className="max-w-[16ch] text-center text-[40px] font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
          Tu <span className="text-orange-400">marca</span>, sin fricción
        </h1>

        <p className="mt-7 max-w-xl text-justify text-[17px] leading-relaxed text-white/80">
          Un copiloto personal que arma tu perfil de marca, audita tu presencia en LinkedIn,
          genera contenido con tu voz y prioriza a quién vale la pena contactar — todo en un solo
          lugar, sin bots ni automatismos dentro de ninguna plataforma.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-3.5">
          <Link
            href="/como-funciona"
            className="rounded-md border border-white/20 bg-white/6 px-6 py-3.5 font-data text-[12.5px] font-semibold uppercase tracking-wide text-white transition-colors hover:bg-white/12"
          >
            Ver cómo funciona
          </Link>
          <Link
            href="/registro"
            className="rounded-md border border-white bg-white px-6 py-3.5 font-data text-[12.5px] font-semibold uppercase tracking-wide text-primary-dark transition-opacity hover:opacity-90"
          >
            → Crear cuenta
          </Link>
        </div>

        <div className="mt-9 flex flex-col items-center gap-3">
          <span className="font-data text-[10px] uppercase tracking-wider text-white/35">
            Conectado con
          </span>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5">
            {PLATAFORMAS.map((plataforma) => (
              <a
                key={plataforma.nombre}
                href={plataforma.url}
                target="_blank"
                rel="noopener noreferrer"
                title={plataforma.nombre}
                className="transition-transform duration-150 hover:scale-125"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- logos chicos decorativos (~24px de alto), no vale el overhead de next/image para esto */}
                <img
                  src={`/logos-plataformas/${plataforma.archivo}`}
                  alt={plataforma.nombre}
                  className="h-6 w-auto rounded-sm object-contain opacity-90 hover:opacity-100"
                />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Espacio reservado para una imagen propia — vacío a propósito por ahora. */}
      <div className="mt-14 w-full max-w-4xl flex-1" aria-hidden="true" />

      <span className="pb-2 font-data text-[11px] uppercase tracking-wider text-white/35">
        marca·personal
      </span>
    </section>
  );
}
