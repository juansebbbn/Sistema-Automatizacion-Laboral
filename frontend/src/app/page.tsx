import Link from "next/link";
import BarraNavegacion from "@/components/BarraNavegacion";
import IndicadorProgreso from "@/components/IndicadorProgreso";
import { ErrorSesionInvalida, llamarApi, redirigirSiSesionInvalida } from "@/lib/api-cliente";
import { obtenerTokenSesion } from "@/lib/auth";
import type {
  AuditoriaRespuesta,
  Candidatura,
  ContactoNetworking,
  PerfilMarcaPersonal,
  PosteoGenerado,
} from "@/lib/tipos";

const ETIQUETAS_ONBOARDING = ["Objetivo", "Marca personal", "Personalidad", "Trayectoria", "Ritmo y formato"];

interface Modulo {
  href: string;
  titulo: string;
  descripcion: string;
  stat?: string;
}

// Trae cada recurso por separado y tolera que cualquiera falle (perfil sin completar da 404,
// y ningún módulo depende de otro para poder mostrarse) — un solo endpoint caído no debe tirar
// abajo todo el dashboard, cada card se degrada a su descripción genérica sin el dato en vivo.
// La sesión inválida es la única excepción: ahí sí hay que cortar y redirigir (si no, esta
// página quedaba mostrando un dashboard vacío sin avisar que en realidad la sesión venció).
async function obtenerConToken<T>(path: string, token: string): Promise<T | null> {
  try {
    return await llamarApi<T>(path, { token });
  } catch (error) {
    if (error instanceof ErrorSesionInvalida) redirigirSiSesionInvalida(error);
    return null;
  }
}

// CAMBIOS.md (19/08/2026): esta página seguía siendo el placeholder de la primera sesión
// ("los módulos se van a ir agregando acá") a pesar de que los 7 módulos del roadmap ya estaban
// completos — la razón concreta detrás de "la interfaz está muy rota": la primera pantalla que
// ve cualquier usuario después de loguearse no reflejaba nada de lo que el sistema ya podía hacer.
export default async function PaginaInicio() {
  const token = await obtenerTokenSesion();
  const perfil = token ? await obtenerConToken<PerfilMarcaPersonal>("/api/onboarding/perfil", token) : null;

  const [auditorias, posteos, candidaturas, contactos] = token
    ? await Promise.all([
        obtenerConToken<AuditoriaRespuesta[]>("/api/auditor/perfil/historial", token),
        obtenerConToken<PosteoGenerado[]>("/api/contenido/historial", token),
        obtenerConToken<Candidatura[]>("/api/candidaturas", token),
        obtenerConToken<ContactoNetworking[]>("/api/networking/contactos", token),
      ])
    : [null, null, null, null];

  const modulos: Modulo[] = [
    {
      href: "/teoria",
      titulo: "Teoría",
      descripcion: "Conceptos de empleabilidad, marca personal y networking, con bibliografía.",
    },
    {
      href: "/perfil",
      titulo: "Auditor de perfil",
      descripcion: "Evaluá un campo de tu perfil (LinkedIn u otra plataforma) y recibí una sugerencia.",
      stat: auditorias ? `${auditorias.length} auditorías` : undefined,
    },
    {
      href: "/contenido",
      titulo: "Contenido",
      descripcion: "Generá posteos listos para publicar, calibrados con tu marca personal.",
      stat: posteos ? `${posteos.length} posteos generados` : undefined,
    },
    {
      href: "/ofertas",
      titulo: "Ofertas",
      descripcion: "Ofertas rankeadas según tu perfil, y análisis puntual de una oferta pegada.",
    },
    {
      href: "/ofertas/candidaturas",
      titulo: "Candidaturas",
      descripcion: "Tracker de a qué te postulaste, en qué etapa está y qué sigue.",
      stat: candidaturas ? `${candidaturas.length} candidaturas` : undefined,
    },
    {
      href: "/networking",
      titulo: "Networking",
      descripcion: "Importá tus conexiones de LinkedIn y priorizá a quién vale la pena reconectar.",
      stat: contactos ? `${contactos.length} contactos` : undefined,
    },
  ];

  return (
    <>
      <BarraNavegacion />
      <main className="mx-auto max-w-4xl space-y-8 px-6 py-10">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">
            {perfil?.objetivoPrincipal ? "Qué seguimos hoy" : "Bienvenido/a"}
          </h1>
          <p className="mt-1 text-neutral-600">
            {perfil?.objetivoPrincipal
              ? perfil.objetivoPrincipal
              : "Empezá completando tu perfil de marca personal — de ahí sale todo lo demás."}
          </p>
        </div>

        <section className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-neutral-900">Onboarding de marca personal</h2>
            <Link href="/onboarding" className="text-sm font-medium text-neutral-900 hover:underline">
              {perfil ? (perfil.bloquesCompletados >= 5 ? "Revisar" : "Continuar") : "Empezar"} →
            </Link>
          </div>
          <div className="mt-4">
            <IndicadorProgreso
              pasos={5}
              pasoActual={perfil ? Math.min(perfil.bloquesCompletados + 1, 5) : 1}
              etiquetas={ETIQUETAS_ONBOARDING}
            />
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold text-neutral-900">Módulos</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {modulos.map((modulo) => (
              <Link
                key={modulo.href}
                href={modulo.href}
                className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-white p-5 shadow-sm transition-colors hover:border-neutral-400"
              >
                <div>
                  <h3 className="font-medium text-neutral-900">{modulo.titulo}</h3>
                  <p className="mt-1 text-sm text-neutral-600">{modulo.descripcion}</p>
                </div>
                {modulo.stat && <p className="mt-4 text-xs font-medium text-neutral-500">{modulo.stat}</p>}
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
