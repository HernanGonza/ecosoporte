import { NOMBRE_SISTEMA } from '@eco/shared/marca';

/** Pie verde con el patrón de flores y la firma de Misiones, igual en todos los sistemas Eco. */
export function Pie() {
  return (
    <footer className="pie-eco">
      <p>
        <strong>{NOMBRE_SISTEMA}</strong>
        <span aria-hidden> · </span>
        Ministerio de Ecología y Recursos Naturales Renovables de Misiones
      </p>
      <img src="/marca/misiones.svg" alt="Misiones, Gobierno de la Provincia" />
    </footer>
  );
}
