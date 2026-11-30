import { useEffect, useRef, type ReactNode } from 'react';
import { alerta } from '../../lib/mensajes';
import { NOMBRE_SISTEMA } from '@eco/shared/marca';
import { NombreSistema } from '../../componentes/Firma';
import { FlorLapacho } from '../../componentes/FlorLapacho';
import { SelectorTema } from '../../componentes/SelectorTema';

/** Marco de las pantallas públicas: franja institucional y formulario, como en los demás sistemas Eco. */
export function Marco({
  titulo,
  bajada,
  children,
}: {
  titulo: string;
  bajada?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:h-dvh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:overflow-hidden">
      <section className="relative isolate hidden h-dvh flex-col justify-between overflow-hidden bg-panel p-12 text-panel-texto lg:flex">
        <div aria-hidden className="patron-flores absolute inset-0 -z-10" />
        <div aria-hidden className="panel-sombra absolute inset-0 -z-10" />
        <FlorLapacho className="flor-entrada size-28" />
        <div>
          <p className="mb-3 text-sm font-semibold tracking-[0.28em] text-panel-etiqueta uppercase">Ecología Misiones · {NOMBRE_SISTEMA}</p>
          <p className="max-w-md text-5xl leading-[1.05] font-bold tracking-tight">
            Soporte técnico del <span className="text-panel-destacado">Ministerio</span>, en un solo lugar.
          </p>
          <p className="mt-4 max-w-md leading-6 opacity-75">Pedidos de ayuda para equipos, redes y sistemas.</p>
        </div>
      </section>
      {/* Se desplaza solo esta columna y sin barra visible: el ancho no cambia entre sistemas. */}
      <div className="relative flex flex-col lg:min-h-0 lg:overflow-y-auto lg:[scrollbar-width:none]">
        <SelectorTema className="absolute top-3 right-3" />
        <main className="ingreso flex flex-1 justify-center px-5 pb-3">
          <div className="ingreso-columna w-full max-w-sm">
            <p className="mb-8 flex h-12 items-center gap-2.5 text-3xl leading-none">
              <FlorLapacho className="size-12" />
              <NombreSistema />
            </p>
            <h1>{titulo}</h1>
            {bajada && <p className="mt-1 text-sm leading-5 text-suave">{bajada}</p>}
            <div className="h-7" />
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

/** Muestra su contenido como mensaje (SweetAlert2). Si es un resultado correcto, además queda escrito en la página. */
export function Alerta({ children, tono = 'peligro' }: { children: ReactNode; tono?: 'peligro' | 'exito' }) {
  const texto = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const t = texto.current?.textContent;
    if (t) void alerta(t, tono === 'exito' ? 'success' : 'error');
  }, [tono]);
  return (
    <p ref={texto} hidden={tono !== 'exito'} role="status" className="rounded-xl bg-exito-suave p-3 text-sm text-exito-sobre-suave">
      {children}
    </p>
  );
}
