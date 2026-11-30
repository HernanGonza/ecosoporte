import { Moon, Sun } from 'lucide-react';
import { useAlmacen } from '../lib/almacen';
import { cambiarPreferencias, preferencias } from '../lib/preferencias';
import { Boton } from './ui/basicos';

export function SelectorTema({ className }: { className?: string }) {
  const oscuro = useAlmacen(preferencias, (p) => p.tema) === 'oscuro';
  const texto = oscuro ? 'Usar tema claro' : 'Usar tema oscuro';
  return (
    <Boton
      variante="fantasma"
      tamano="icono"
      className={className}
      aria-label={texto}
      title={texto}
      onClick={() => cambiarPreferencias({ tema: oscuro ? 'claro' : 'oscuro' })}
    >
      {oscuro ? <Sun aria-hidden className="size-5" /> : <Moon aria-hidden className="size-5" />}
    </Boton>
  );
}
