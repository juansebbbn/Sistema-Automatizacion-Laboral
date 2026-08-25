"use client";

import { useEffect, useRef } from "react";

// Sección "Ver cómo funciona" — página propia (app/como-funciona/page.tsx), NO una sección
// scrolleable dentro del landing: el botón del landing navega acá directo (ver PROGRESO.md,
// pedido explícito del usuario tras dos rondas de correcciones al mecanismo de scroll).
//
// Los 5 capítulos van en flujo normal, uno seguido del otro con poco padding entre sí — nada de
// `position: sticky` con altura inflada a 150vh como en los intentos anteriores. Ese mecanismo
// (aunque se corrigió el fade-out para no dejar hueco) igual dejaba un tramo largo de scroll
// "sostenido" sin nada nuevo en pantalla, que es lo que se venía reportando como "pantalla
// completamente azul" entre capítulos. Acá cada capítulo mide lo que su contenido mide, así que
// nunca hay más scroll entre uno y el siguiente que el padding que se ve a simple vista. Cada uno
// se revela una sola vez (fade + leve subida) al entrar en viewport vía IntersectionObserver —
// mismo mecanismo que ya usa BarraLateralSeccion.tsx para el scroll-spy de Teoría.
export default function ComoFunciona() {
  const capRefs = useRef<(HTMLElement | null)[]>([null, null, null, null, null]);

  useEffect(() => {
    const elementos = capRefs.current.filter((el): el is HTMLElement => el !== null);
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      elementos.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }

    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          const el = entrada.target as HTMLElement;
          el.style.opacity = "1";
          el.style.transform = "none";
          observador.unobserve(el);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    elementos.forEach((el) => observador.observe(el));
    return () => observador.disconnect();
  }, []);

  return (
    <div className="bg-primary-deep text-white">
      {/* Intro */}
      <section className="flex min-h-[85vh] flex-col items-center justify-center px-6 py-20 text-center">
        <p className="mb-5 font-data text-xs font-semibold uppercase tracking-[0.14em] text-primary-light">
          Cómo funciona
        </p>
        <h1 className="text-[2rem] font-extrabold leading-[1.15] text-white sm:text-5xl">
          <span className="block">
            <span className="text-orange-400">5</span> Pasos,
          </span>
          <span className="block">
            <span className="text-orange-400">1</span> Sistema,
          </span>
          <span className="block">Tu trabajo.</span>
        </h1>
        <p className="mt-6 max-w-[42ch] text-justify text-pretty text-[17px] leading-relaxed text-white/70">
          Completá el cuestionario de primeros pasos con el mayor detalle posible — es la base de
          los otros cuatro módulos. Cuanto más completo esté tu perfil, más preciso va a ser todo
          lo que el sistema arme después.
        </p>
      </section>

      {/* 01 — Primeros pasos */}
      <article
        ref={(el) => {
          capRefs.current[0] = el;
        }}
        className="relative overflow-hidden border-t border-white/10 px-6 py-14 opacity-0 transition-[opacity,transform] duration-700 ease-out [transform:translateY(24px)] motion-reduce:opacity-100 motion-reduce:[transform:none] md:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(ellipse 700px 700px at 76% 50%, color-mix(in srgb, var(--color-primary-light) 20%, transparent), transparent 60%)",
          }}
        />
        <div className="relative z-10 mx-auto grid w-[min(1140px,92vw)] grid-cols-1 items-center gap-8 md:grid-cols-[0.95fr_1.05fr] md:gap-16">
          <div>
            <div className="mb-4 flex items-baseline gap-2.5">
              <span className="font-data text-[0.95rem] font-semibold text-primary-light">01</span>
              <span className="font-data text-[0.72rem] font-medium uppercase tracking-[0.12em] text-white/55">
                Primeros pasos
              </span>
            </div>
            <h2 className="max-w-[17ch] text-balance text-[1.6rem] font-bold leading-[1.15] text-white sm:text-4xl">
              Todo arranca con quién sos, no con qué buscás.
            </h2>
            <p className="mt-4 max-w-[46ch] text-justify text-pretty text-[1.02rem] leading-relaxed text-white/70">
              Un asistente de cinco bloques arma tu perfil de marca personal — objetivo, tono,
              logros, personalidad, ritmo de publicación. Cada mensaje y cada prioridad que el
              sistema genere después se construye desde acá.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-[0.82rem] font-medium text-primary-light">
              Base de los otros cuatro módulos →
            </span>
          </div>
          <div className="order-first md:order-none">
            <div className="rounded-[0.85rem] border border-border bg-canvas p-6 text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]">
              <div className="mb-4 flex gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
              </div>
              <div className="mb-6 flex items-center">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-primary font-data text-[0.7rem] font-semibold text-white">
                  ✓
                </div>
                <div className="mx-1 h-0.5 flex-1 bg-primary" />
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-primary font-data text-[0.7rem] font-semibold text-white">
                  ✓
                </div>
                <div className="mx-1 h-0.5 flex-1 bg-border" />
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-primary font-data text-[0.7rem] font-semibold text-primary">
                  3
                </div>
                <div className="mx-1 h-0.5 flex-1 bg-border" />
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-border font-data text-[0.7rem] font-semibold text-slate-soft">
                  4
                </div>
                <div className="mx-1 h-0.5 flex-1 bg-border" />
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-border font-data text-[0.7rem] font-semibold text-slate-soft">
                  5
                </div>
              </div>
              <label className="mb-2 block text-[0.78rem] font-medium text-slate">
                ¿Qué te distingue de otros profesionales con un perfil similar al tuyo?
              </label>
              <div className="rounded-md border border-border px-3 py-2.5 text-[0.85rem] text-slate-soft">
                Combino profundidad backend con testing serio y...
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* 02 — Búsqueda de ofertas (orden invertido: maqueta a la izquierda en desktop) */}
      <article
        ref={(el) => {
          capRefs.current[1] = el;
        }}
        className="relative overflow-hidden border-t border-white/10 px-6 py-14 opacity-0 transition-[opacity,transform] duration-700 ease-out [transform:translateY(24px)] motion-reduce:opacity-100 motion-reduce:[transform:none] md:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(ellipse 700px 700px at 24% 50%, color-mix(in srgb, var(--color-primary-light) 20%, transparent), transparent 60%)",
          }}
        />
        <div className="relative z-10 mx-auto grid w-[min(1140px,92vw)] grid-cols-1 items-center gap-8 md:grid-cols-[1.05fr_0.95fr] md:gap-16">
          <div>
            <div className="rounded-[0.85rem] border border-border bg-canvas p-6 text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]">
              <div className="mb-4 flex gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
              </div>
              <div className="mb-4 flex items-center gap-1.5 rounded-md bg-primary-tint px-2.5 py-2 text-[0.72rem] font-semibold text-primary">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M8 1.5 9.3 5.7 13.5 7 9.3 8.3 8 12.5 6.7 8.3 2.5 7 6.7 5.7 8 1.5Z"
                    fill="currentColor"
                  />
                </svg>
                Búsqueda armada por IA a partir de tu perfil
              </div>
              {[92, 85, 78].map((match, i) => (
                <div
                  key={match}
                  className={`flex items-center justify-between py-2.5 ${i > 0 ? "border-t border-border" : ""}`}
                >
                  <div>
                    <div className="mb-1.5 h-2 w-32 rounded-full bg-border" />
                    <div className="h-1.5 w-20 rounded-full bg-[#eef0f2]" />
                  </div>
                  <span className="shrink-0 rounded-full bg-primary-tint px-2 py-0.5 font-data text-[0.68rem] font-semibold text-primary">
                    {match}%
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-4 flex items-baseline gap-2.5">
              <span className="font-data text-[0.95rem] font-semibold text-primary-light">02</span>
              <span className="font-data text-[0.72rem] font-medium uppercase tracking-[0.12em] text-white/55">
                Búsqueda de ofertas
              </span>
            </div>
            <h2 className="max-w-[17ch] text-balance text-[1.6rem] font-bold leading-[1.15] text-white sm:text-4xl">
              La IA busca por vos, no al revés.
            </h2>
            <p className="mt-4 max-w-[46ch] text-justify text-pretty text-[1.02rem] leading-relaxed text-white/70">
              A partir de tu perfil, el sistema arma automáticamente la búsqueda ideal y la cruza
              contra fuentes reales de empleo por país y región. Vos revisás resultados ya
              ordenados por afinidad — nunca una lista genérica.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-[0.82rem] font-medium text-primary-light">
              Hasta diez ofertas por búsqueda, sin ruido →
            </span>
          </div>
        </div>
      </article>

      {/* 03 — Contenido */}
      <article
        ref={(el) => {
          capRefs.current[2] = el;
        }}
        className="relative overflow-hidden border-t border-white/10 px-6 py-14 opacity-0 transition-[opacity,transform] duration-700 ease-out [transform:translateY(24px)] motion-reduce:opacity-100 motion-reduce:[transform:none] md:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(ellipse 700px 700px at 76% 50%, color-mix(in srgb, var(--color-primary-light) 20%, transparent), transparent 60%)",
          }}
        />
        <div className="relative z-10 mx-auto grid w-[min(1140px,92vw)] grid-cols-1 items-center gap-8 md:grid-cols-[0.95fr_1.05fr] md:gap-16">
          <div>
            <div className="mb-4 flex items-baseline gap-2.5">
              <span className="font-data text-[0.95rem] font-semibold text-primary-light">03</span>
              <span className="font-data text-[0.72rem] font-medium uppercase tracking-[0.12em] text-white/55">
                Contenido
              </span>
            </div>
            <h2 className="max-w-[17ch] text-balance text-[1.6rem] font-bold leading-[1.15] text-white sm:text-4xl">
              La IA convierte un tema en un posteo con tu voz.
            </h2>
            <p className="mt-4 max-w-[46ch] text-justify text-pretty text-[1.02rem] leading-relaxed text-white/70">
              A partir de un tema — o un video de YouTube — el generador escribe el copy con tu
              tono y tu biblioteca de ejemplos, y lo revisa con una autocrítica automática antes
              de mostrártelo.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-[0.82rem] font-medium text-primary-light">
              Vos publicás — el sistema nunca postea solo →
            </span>
          </div>
          <div className="order-first md:order-none">
            <div className="rounded-[0.85rem] border border-border bg-canvas p-6 text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]">
              <div className="mb-4 flex gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
              </div>
              <div className="mb-4 text-[0.72rem] text-slate-soft">
                Tema: <b className="font-semibold text-ink">testing en microservicios</b>
              </div>
              <div className="mb-1.5 h-2 w-full rounded-full bg-border" />
              <div className="mb-1.5 h-2 w-[88%] rounded-full bg-border" />
              <div className="mb-4 h-2 w-[62%] rounded-full bg-border" />
              <div className="flex items-center gap-1.5 rounded-md bg-primary-tint px-2.5 py-2 text-[0.72rem] font-semibold text-primary">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M8 1.5 9.3 5.7 13.5 7 9.3 8.3 8 12.5 6.7 8.3 2.5 7 6.7 5.7 8 1.5Z"
                    fill="currentColor"
                  />
                </svg>
                Escrito y revisado por IA
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* 04 — Contactos (orden invertido) */}
      <article
        ref={(el) => {
          capRefs.current[3] = el;
        }}
        className="relative overflow-hidden border-t border-white/10 px-6 py-14 opacity-0 transition-[opacity,transform] duration-700 ease-out [transform:translateY(24px)] motion-reduce:opacity-100 motion-reduce:[transform:none] md:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(ellipse 700px 700px at 24% 50%, color-mix(in srgb, var(--color-primary-light) 20%, transparent), transparent 60%)",
          }}
        />
        <div className="relative z-10 mx-auto grid w-[min(1140px,92vw)] grid-cols-1 items-center gap-8 md:grid-cols-[1.05fr_0.95fr] md:gap-16">
          <div>
            <div className="rounded-[0.85rem] border border-border bg-canvas p-6 text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]">
              <div className="mb-4 flex gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
              </div>
              {[72, 65, 40].map((score, i) => (
                <div
                  key={score}
                  className={`flex items-center gap-3 py-2.5 ${i > 0 ? "border-t border-border" : ""}`}
                >
                  <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-primary to-primary-light" />
                  <div className="flex-1">
                    <div className="mb-1.5 h-2 w-24 rounded-full bg-border" />
                    <div className="h-1.5 w-16 rounded-full bg-[#eef0f2]" />
                  </div>
                  <span className="font-data text-[0.78rem] font-semibold text-primary">{score}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-4 flex items-baseline gap-2.5">
              <span className="font-data text-[0.95rem] font-semibold text-primary-light">04</span>
              <span className="font-data text-[0.72rem] font-medium uppercase tracking-[0.12em] text-white/55">
                Contactos
              </span>
            </div>
            <h2 className="max-w-[17ch] text-balance text-[1.6rem] font-bold leading-[1.15] text-white sm:text-4xl">
              Tu red, ordenada por con quién de verdad conviene hablar.
            </h2>
            <p className="mt-4 max-w-[46ch] text-justify text-pretty text-[1.02rem] leading-relaxed text-white/70">
              Importá tu Connections.csv de LinkedIn y cada contacto llega con un puntaje de
              alineación automático — empresa, rol, interacción previa — para saber a quién
              priorizar esta semana.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-[0.82rem] font-medium text-primary-light">
              Nada se envía por vos, nunca →
            </span>
          </div>
        </div>
      </article>

      {/* 05 — Auditor */}
      <article
        ref={(el) => {
          capRefs.current[4] = el;
        }}
        className="relative overflow-hidden border-t border-white/10 px-6 py-14 opacity-0 transition-[opacity,transform] duration-700 ease-out [transform:translateY(24px)] motion-reduce:opacity-100 motion-reduce:[transform:none] md:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              "radial-gradient(ellipse 700px 700px at 76% 50%, color-mix(in srgb, var(--color-primary-light) 20%, transparent), transparent 60%)",
          }}
        />
        <div className="relative z-10 mx-auto grid w-[min(1140px,92vw)] grid-cols-1 items-center gap-8 md:grid-cols-[0.95fr_1.05fr] md:gap-16">
          <div>
            <div className="mb-4 flex items-baseline gap-2.5">
              <span className="font-data text-[0.95rem] font-semibold text-primary-light">05</span>
              <span className="font-data text-[0.72rem] font-medium uppercase tracking-[0.12em] text-white/55">
                Auditor
              </span>
            </div>
            <h2 className="max-w-[17ch] text-balance text-[1.6rem] font-bold leading-[1.15] text-white sm:text-4xl">
              Un espejo, campo por campo, antes de publicar nada.
            </h2>
            <p className="mt-4 max-w-[46ch] text-justify text-pretty text-[1.02rem] leading-relaxed text-white/70">
              Analiza tu perfil de LinkedIn — o la plataforma que uses — contra tu propia marca
              personal y te dice, por campo, qué está funcionando y qué no. Vos decidís qué
              cambiar.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-[0.82rem] font-medium text-primary-light">
              Cero bots dentro de la plataforma, siempre →
            </span>
          </div>
          <div className="order-first md:order-none">
            <div className="rounded-[0.85rem] border border-border bg-canvas p-6 text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]">
              <div className="mb-4 flex gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
                <span className="h-1.5 w-1.5 rounded-full bg-border" />
              </div>
              {[{ ok: true }, { ok: false }, { ok: true }].map((fila, i) => (
                <div key={i} className="flex items-start gap-2.5 py-2">
                  <div
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-bold ${
                      fila.ok ? "bg-primary-tint text-primary" : "bg-primary-light/25 text-primary-dark"
                    }`}
                  >
                    {fila.ok ? "✓" : "!"}
                  </div>
                  <div className="flex-1">
                    <div className="mb-1.5 h-2 w-36 rounded-full bg-border" />
                    <div className="h-1.5 w-48 rounded-full bg-[#eef0f2]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </article>

      {/* Cierre */}
      <section className="flex min-h-[70vh] flex-col items-center justify-center border-t border-white/10 px-6 py-20 text-center">
        <h2 className="max-w-[18ch] text-balance text-[1.8rem] font-extrabold text-white sm:text-4xl">
          Ese es el recorrido completo.
        </h2>
        <p className="mt-5 max-w-[40ch] text-justify text-pretty text-white/70">
          Cinco módulos que se alimentan entre sí, arrancando siempre por vos.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3.5">
          <a
            href="/registro"
            className="rounded-md border border-white bg-white px-6 py-3.5 font-data text-[12.5px] font-semibold uppercase tracking-wide text-primary-dark transition-opacity hover:opacity-90"
          >
            → Crear cuenta
          </a>
          <a
            href="/login"
            className="rounded-md border border-white/20 bg-white/6 px-6 py-3.5 font-data text-[12.5px] font-semibold uppercase tracking-wide text-white transition-colors hover:bg-white/12"
          >
            Iniciar sesión
          </a>
        </div>
      </section>
    </div>
  );
}
