/** Único lugar que conoce los nombres de los claims del portal. Los desconocidos se ignoran. */
import type { Rol } from '@eco/shared/dominio';
import { zEmail, zRol } from '@eco/shared/schemas';

export interface ClaimsPortal {
  email: string;
  nombre: string | null;
  sub: string | null;
  jti: string | null;
  /** Segundos desde la época. */
  exp: number;
  /** Destino del pase de EcoPortal: ingresar o solo consultar acceso. null = token sin ese dato. */
  use: 'login' | 'acceso' | null;
  /** Rol que figura en Personal. null = el portal no lo informa y se conserva el local. */
  rol: Rol | null;
  /** Área en Personal (solo en pases de ingreso). null = no se informa y se conserva la local. */
  area: string | null;
}

/** Vida máxima de un pase con `use`: 60 s de emisión más 60 s de margen. */
const VIDA_MAXIMA_SEG = 120;
/** Cuánto puede adelantarse el reloj del emisor (contrato, sección 2b). */
const ADELANTO_MAXIMO_SEG = 60;

const texto = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);

export function mapearClaimsPortal(claims: Record<string, unknown>): ClaimsPortal | null {
  const email = zEmail.safeParse(claims.email);
  if (!email.success || typeof claims.exp !== 'number') return null;
  const { jti, use, iat } = claims;
  const exp = claims.exp;
  // Los pases de EcoPortal (con `use`) son de un solo uso, de vida corta y para un único sistema.
  if (use !== undefined) {
    if (use !== 'login' && use !== 'acceso') return null;
    if (typeof jti !== 'string' || !jti || typeof claims.aud !== 'string') return null;
    if (typeof iat !== 'number' || exp - iat > VIDA_MAXIMA_SEG) return null;
    if (iat > Date.now() / 1000 + ADELANTO_MAXIMO_SEG) return null;
  }
  const rol = zRol.safeParse(claims.rol);
  return {
    email: email.data,
    nombre: texto(claims.name) ?? texto(claims.nombre),
    sub: texto(claims.sub),
    jti: typeof jti === 'number' ? String(jti) : texto(jti),
    exp,
    use: use ?? null,
    rol: rol.success ? rol.data : null,
    area: use === 'login' ? (texto(claims.area)?.slice(0, 120) ?? null) : null,
  };
}
