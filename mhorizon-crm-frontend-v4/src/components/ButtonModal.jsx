import { useState } from 'react';
import { AlignCenter, AlignLeft, Trash2, X } from 'lucide-react';
import Modal from './Modal';
import { ui } from '../utils/theme';
import { COLORES_BOTON, enlaceSeguro } from '../utils/emailBlocks';

const NOMBRES = { naranja: 'Naranja', azul: 'Azul' };
const TEXTO_MAX = 45;
// Si se escribe "mhorizon.com.ec/..." se completa con https://
const completar = (url) => { const u = url.trim(); return !u || /^[a-z][a-z0-9+.-]*:/i.test(u) ? u : `https://${u}`; };
const esValido = (url) => { const u = enlaceSeguro(url); return !!u && (!/^https?:/i.test(u) || /^https?:\/\/[^\s/]+\.[^\s/]{2,}/i.test(u)); };

const Opciones = ({ titulo, opciones, valor, onChange }) => (
  <fieldset>
    <legend className={`${ui.label} mb-2`}>{titulo}</legend>
    <div className="flex gap-2">
      {opciones.map(([key, nombre, icono]) => (
        <button type="button" key={key} onClick={() => onChange(key)} aria-pressed={valor === key}
          className={`h-10 flex-1 inline-flex items-center justify-center gap-2 rounded-lg border px-2 text-sm font-medium cursor-pointer transition-colors ${valor === key ? 'border-brand-600 bg-brand-600/5 text-slate-900' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
          {icono}{nombre}
        </button>
      ))}
    </div>
  </fieldset>
);

// Crear o cambiar un botón del correo personal: texto, enlace, color y posición. Se monta al abrirse, así siempre parte del botón elegido
export default function ButtonModal({ inicial, onGuardar, onQuitar, onClose }) {
  const [texto, setTexto] = useState(inicial?.texto || '');
  const [url, setUrl] = useState(inicial?.url || '');
  const [color, setColor] = useState(inicial?.color || 'naranja');
  const [posicion, setPosicion] = useState(inicial?.posicion || 'izquierda');
  const [intento, setIntento] = useState(false);
  const enlace = completar(url);
  const faltaTexto = !texto.trim();
  const malEnlace = !esValido(enlace);

  const guardar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIntento(true);
    if (!faltaTexto && !malEnlace) onGuardar({ texto: texto.trim(), url: enlace, color, posicion });
  };

  return (
    <Modal isOpen onClose={onClose} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
      <form onSubmit={guardar} noValidate>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">{inicial ? 'Cambiar botón' : 'Crear botón'}</h3>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="h-8 w-8 grid place-items-center rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"><X size={18} /></button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label htmlFor="boton-texto" className={`${ui.label} block mb-2`}>Texto del botón</label>
            <input id="boton-texto" type="text" autoFocus maxLength={TEXTO_MAX} value={texto} onChange={(e) => setTexto(e.target.value)}
              aria-invalid={intento && faltaTexto} aria-describedby="boton-texto-ayuda" className={`${ui.input} w-full`} placeholder="Realice su primera consulta gratuita" />
            <p id="boton-texto-ayuda" className={`text-xs mt-1.5 ${intento && faltaTexto ? 'font-medium text-rose-600' : 'text-slate-500'}`}>
              {intento && faltaTexto ? 'Escribe el texto del botón.' : 'En el correo sale en mayúsculas.'}
            </p>
          </div>
          <div>
            <label htmlFor="boton-enlace" className={`${ui.label} block mb-2`}>Enlace</label>
            <input id="boton-enlace" type="text" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)}
              aria-invalid={intento && malEnlace} aria-describedby="boton-enlace-ayuda" className={`${ui.input} w-full`} placeholder="https://mhorizon.com.ec/consulta-tributaria" />
            <p id="boton-enlace-ayuda" className={`text-xs mt-1.5 ${intento && malEnlace ? 'font-medium text-rose-600' : 'text-slate-500'}`}>
              {intento && malEnlace ? 'Escribe un enlace completo, como https://mhorizon.com.ec' : 'La página que se abre al pulsarlo.'}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Opciones titulo="Color" valor={color} onChange={setColor}
              opciones={Object.entries(COLORES_BOTON).map(([key, hex]) => [key, NOMBRES[key] || key, <span key="muestra" className="h-4 w-4 rounded" style={{ backgroundColor: hex }} />])} />
            <Opciones titulo="Posición" valor={posicion} onChange={setPosicion}
              opciones={[['izquierda', 'Izquierda', <AlignLeft key="icono" size={16} />], ['centro', 'Centro', <AlignCenter key="icono" size={16} />]]} />
          </div>
          <div>
            <p className={`${ui.label} mb-2`}>Así se verá</p>
            <div className="editor-body rounded-lg border border-slate-200 px-4 py-3">
              <div className="mh-boton" data-posicion={posicion}><span style={{ backgroundColor: COLORES_BOTON[color] }}>{texto.trim() || 'Texto del botón'}</span></div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 px-6 py-4 border-t border-slate-200">
          {onQuitar && <button type="button" onClick={onQuitar} className="h-10 px-3 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 size={15} />Quitar</button>}
          <button type="button" onClick={onClose} className={`${ui.btn} ml-auto`}>Cancelar</button>
          <button type="submit" className={ui.btnPrimary}>{inicial ? 'Guardar cambios' : 'Poner botón'}</button>
        </div>
      </form>
    </Modal>
  );
}
