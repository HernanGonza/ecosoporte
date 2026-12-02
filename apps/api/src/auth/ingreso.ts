/**
 * Regla de ingreso común al portal y al login local. En cada ingreso se actualizan nombre, área y estado
 * según Personal. Quien no figura en Personal solo entra si ya tiene un usuario local activo.
 */
import { eq } from 'drizzle-orm';
import { buscarUsuarioPorEmail, sincronizarUsuarioPersonal, usuarios, type Ejecutor } from '../db';
import type { PersonalProvider } from './personal';

/**
 * Id del usuario habilitado para ingresar, o null. Si Personal falla se propaga el error, salvo con
 * `tolerarFallo` (login local): ahí valen los datos locales de un usuario ya existente.
 */
export async function resolverIngreso(
  db: Ejecutor,
  personal: PersonalProvider,
  email: string,
  opciones: {
    tolerarFallo?: boolean;
    alFallar?: (e: unknown) => void;
    /** Pase de ingreso de EcoPortal, que ya validó al empleado: si no figura aquí, se lo da de alta. */
    altaPortal?: { nombre: string; area?: string | null };
  } = {},
): Promise<string | null> {
  let empleado = null;
  try {
    empleado = await personal.buscarPorEmail(email);
  } catch (e) {
    opciones.alFallar?.(e);
    if (!opciones.tolerarFallo) throw e;
  }
  if (empleado)
    await sincronizarUsuarioPersonal(db, {
      email,
      nombre: empleado.nombre,
      areaNombre: empleado.area_nombre,
      activo: empleado.activo,
    });
  let u = await buscarUsuarioPorEmail(db, email);
  if (!u && !empleado && opciones.altaPortal) {
    await sincronizarUsuarioPersonal(db, { email, nombre: opciones.altaPortal.nombre, areaNombre: opciones.altaPortal.area ?? null, activo: true });
    u = await buscarUsuarioPorEmail(db, email);
  } else if (u?.activo && !empleado && opciones.altaPortal?.area) {
    // El área de Personal manda: se actualiza en cada ingreso (sin tocar si el pase no la trae).
    await sincronizarUsuarioPersonal(db, {
      email,
      nombre: opciones.altaPortal.nombre,
      areaNombre: opciones.altaPortal.area,
      activo: true,
    });
  }
  return u?.activo ? u.id : null;
}

export const registrarAcceso = (db: Ejecutor, id: string) =>
  db.update(usuarios).set({ ultimoAcceso: new Date() }).where(eq(usuarios.id, id));
