/**
 * Todos los avisos, errores y confirmaciones pasan por acá (SweetAlert2 con la marca, igual que en los demás
 * sistemas Eco). Los estilos están en styles/mensajes.css y usan los colores de tokens.css.
 */
import type { SweetAlertIcon, SweetAlertOptions, SweetAlertResult } from 'sweetalert2';

type Opciones = { id?: string; description?: string; duration?: number; action?: { label: string; onClick: () => void } };

// Un <dialog> modal tapa todo lo que quede afuera: el mensaje se dibuja dentro del que esté abierto.
const destino = () => [...document.querySelectorAll<HTMLElement>('dialog[open]')].at(-1) ?? document.body;
let cola: Promise<unknown> = Promise.resolve();
let idVisible: string | undefined;

async function disparar(o: SweetAlertOptions): Promise<SweetAlertResult> {
  const { Swal } = await import('./swal');
  return Swal.fire({
    target: destino(),
    buttonsStyling: false,
    reverseButtons: true,
    heightAuto: false,
    ...o,
  } as SweetAlertOptions);
}

/** Los diálogos se muestran de a uno; los avisos breves esperan a que se cierre el que esté abierto. */
function dialogo(o: SweetAlertOptions) {
  const r = cola.then(() => disparar({ customClass: { popup: 'eco-swal' }, ...o }));
  cola = r.catch(() => undefined);
  return r;
}

function aviso(icono: SweetAlertIcon, titulo: string, { id, description, duration, action }: Opciones = {}) {
  if (id && id === idVisible) return;
  void cola.then(() => {
    idVisible = id;
    void disparar({
      toast: true,
      position: 'bottom',
      icon: icono,
      title: titulo,
      text: description,
      showConfirmButton: !!action,
      confirmButtonText: action?.label,
      showCloseButton: !!action,
      // Con duración infinita queda hasta que se lo cierre.
      timer: duration === Infinity ? undefined : (duration ?? (action || icono === 'error' || icono === 'warning' ? 7000 : 3500)),
      timerProgressBar: true,
      customClass: { popup: 'eco-toast' },
      didClose: () => {
        if (idVisible === id) idVisible = undefined;
      },
    }).then((r) => r.isConfirmed && action?.onClick());
  });
}

export const toast = Object.assign((titulo: string, o?: Opciones) => aviso('info', titulo, o), {
  success: (titulo: string, o?: Opciones) => aviso('success', titulo, o),
  error: (titulo: string, o?: Opciones) => aviso('error', titulo, o),
  info: (titulo: string, o?: Opciones) => aviso('info', titulo, o),
  warning: (titulo: string, o?: Opciones) => aviso('warning', titulo, o),
});

const pendientes = new Map<string, Promise<SweetAlertResult>>();

/** Mensaje que se cierra con un botón: errores de un formulario o resultados importantes. No se repite. */
export function alerta(texto: string, icono: 'error' | 'success' = 'error') {
  let r = pendientes.get(texto);
  if (!r) {
    r = dialogo({
      icon: icono,
      title: icono === 'error' ? 'Revise los datos' : 'Listo',
      text: texto,
      confirmButtonText: 'Entendido',
    }).finally(() => pendientes.delete(texto));
    pendientes.set(texto, r);
  }
  return r;
}

export async function confirmar(o: {
  titulo: string;
  texto?: string;
  confirmar: string;
  peligro?: boolean;
}): Promise<boolean> {
  const r = await dialogo({
    icon: o.peligro ? 'warning' : 'question',
    title: o.titulo,
    text: o.texto,
    showCancelButton: true,
    confirmButtonText: o.confirmar,
    cancelButtonText: 'Volver',
    customClass: { popup: 'eco-swal', confirmButton: o.peligro ? 'swal2-confirm eco-peligro' : 'swal2-confirm' },
  });
  return r.isConfirmed;
}

/** Pide un texto opcional. Devuelve null si se cancela. */
export async function pedirTexto(o: { titulo: string; etiqueta: string; confirmar: string }): Promise<string | null> {
  const r = await dialogo({
    title: o.titulo,
    input: 'textarea',
    inputLabel: o.etiqueta,
    // `inputAttributes` se aplica a todos los controles ocultos del diálogo: se configura solo el visible.
    didOpen: (el) => {
      const campo = el.querySelector<HTMLTextAreaElement>('textarea.swal2-textarea');
      campo?.setAttribute('maxlength', '2000');
      campo?.setAttribute('aria-label', o.etiqueta);
    },
    showCancelButton: true,
    confirmButtonText: o.confirmar,
    cancelButtonText: 'Volver',
  });
  return r.isConfirmed ? String(r.value ?? '') : null;
}
