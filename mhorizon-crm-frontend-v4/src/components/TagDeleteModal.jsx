import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import api from '../api/api';
import Modal from './Modal';
import { ui } from '../utils/theme';
import { parseTags } from '../utils/tags';
import { confirmAction, notifyError, notifySuccess } from '../utils/notify';

// La pone el servidor a quien se da de baja (TrackingController::ETIQUETA_BAJA): no se elimina desde aquí
const ETIQUETA_BAJA = 'Desuscrito';
const CORREOS_POR_ENVIO = 500;
const CON_BUSCADOR = 8;
const enProspectos = (n) => `${n} ${n === 1 ? 'prospecto' : 'prospectos'}`;

// Posiciones de los correos que el servidor rechazó por estar mal escritos (errores "emails.3")
const rechazados = (error) => new Set(Object.keys(error?.response?.data?.errors || {})
  .filter(k => /^emails\.\d+$/.test(k)).map(k => Number(k.slice('emails.'.length))));

// Quita una etiqueta de esos correos, por partes. Un correo mal escrito hace que el servidor rechace
// toda su parte: se aparta y se envía el resto. Devuelve cuántos prospectos quedaron sin cambiar
async function quitarDeTodos(etiqueta, emails) {
  let pendientes = 0;
  for (let i = 0; i < emails.length; i += CORREOS_POR_ENVIO) {
    const parte = emails.slice(i, i + CORREOS_POR_ENVIO);
    try {
      await api.post('/leads/etiquetas/remove-bulk', { emails: parte, etiqueta });
    } catch (error) {
      console.error('Error al eliminar la etiqueta', error);
      const malos = rechazados(error);
      const validos = malos.size > 0 ? parte.filter((_, n) => !malos.has(n)) : [];
      const listo = validos.length > 0 && await api.post('/leads/etiquetas/remove-bulk', { emails: validos, etiqueta }).then(() => true, () => false);
      pendientes += listo ? malos.size : parte.length;
    }
  }
  return pendientes;
}

// Ventana para eliminar etiquetas de toda la base. Una etiqueta existe mientras algún prospecto la tenga:
// eliminarla es quitarla de todos. Los prospectos no se borran
export default function TagDeleteModal({ leads, onClose, onDeleted }) {
  const [elegidas, setElegidas] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [working, setWorking] = useState(false);

  // Etiqueta → correos de los prospectos que la tienen
  const correosPorEtiqueta = useMemo(() => {
    const mapa = new Map();
    leads.forEach(l => new Set(parseTags(l.etiquetas)).forEach(t => {
      if (!String(t).trim()) return;
      if (!mapa.has(t)) mapa.set(t, []);
      mapa.get(t).push(l.email);
    }));
    return mapa;
  }, [leads]);
  // En orden alfabético, con la del sistema al final
  const etiquetas = useMemo(() => [...correosPorEtiqueta.keys()].sort((a, b) =>
    (a === ETIQUETA_BAJA) - (b === ETIQUETA_BAJA) || a.localeCompare(b, 'es', { sensitivity: 'base' })), [correosPorEtiqueta]);
  const q = busqueda.trim().toLowerCase();
  const visibles = etiquetas.filter(t => !q || t.toLowerCase().includes(q));
  const alternar = (tag) => setElegidas(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  const cerrar = () => { if (!working) onClose(); };

  const eliminar = async (e) => {
    e.preventDefault();
    if (elegidas.length === 0) return;
    const una = elegidas.length === 1;
    const afectados = new Set(elegidas.flatMap(t => correosPorEtiqueta.get(t) || [])).size;
    const confirmed = await confirmAction({
      title: una ? `¿Eliminar la etiqueta "${elegidas[0]}"?` : `¿Eliminar ${elegidas.length} etiquetas?`,
      text: `${una ? '' : `${elegidas.join(', ')}. `}Se ${una ? 'quitará' : 'quitarán'} de ${enProspectos(afectados)}, que ${afectados === 1 ? 'sigue' : 'siguen'} en la base de datos. No se puede deshacer. Si hay una difusión en curso con ${una ? 'esta etiqueta' : 'estas etiquetas'}, espera a que termine.`,
      confirmText: 'Sí, eliminar',
      danger: true,
    });
    if (!confirmed) return;

    setWorking(true);
    const conPendientes = [];
    for (const tag of elegidas) {
      const pendientes = await quitarDeTodos(tag, correosPorEtiqueta.get(tag) || []);
      if (pendientes > 0) conPendientes.push(`"${tag}" en ${enProspectos(pendientes)}`);
    }
    await onDeleted(elegidas);
    onClose();
    if (conPendientes.length > 0) notifyError(`Todavía queda ${conPendientes.join(', ')}. Revisa que el correo esté bien escrito o vuelve a intentarlo.`, 'No se eliminó del todo');
    else notifySuccess(una ? `La etiqueta "${elegidas[0]}" se eliminó.` : `Se eliminaron ${elegidas.length} etiquetas.`);
  };

  return (
    <Modal isOpen onClose={cerrar} className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-md">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-base font-semibold text-slate-900">Eliminar etiquetas</h3>
        <button type="button" onClick={cerrar} aria-label="Cerrar" className="text-slate-400 hover:text-slate-800 cursor-pointer"><X size={20} /></button>
      </div>
      <p className="text-sm text-slate-600 mb-4">Marca las que ya no quieras usar. Se quitan de todos los prospectos que las tengan; los prospectos no se borran.</p>
      <form onSubmit={eliminar}>
        {etiquetas.length > CON_BUSCADOR && (
          <div className="relative mb-3">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar etiqueta" aria-label="Buscar etiqueta" className={`${ui.input} w-full pl-9`} />
          </div>
        )}
        <ul className="max-h-72 overflow-y-auto divide-y divide-slate-100 rounded-lg border border-slate-200 mb-4">
          {visibles.length === 0 && <li className="px-3 py-2.5 text-sm text-slate-500">{q ? 'Ninguna etiqueta coincide.' : 'Aún no hay etiquetas.'}</li>}
          {visibles.map(tag => {
            const delSistema = tag === ETIQUETA_BAJA;
            return (
              <li key={tag}>
                <label className={`flex items-center gap-3 px-3 py-2.5 text-sm ${delSistema ? '' : 'cursor-pointer hover:bg-slate-50'}`}>
                  <input type="checkbox" checked={elegidas.includes(tag)} disabled={delSistema || working} onChange={() => alternar(tag)} className="h-4 w-4 shrink-0 rounded accent-brand-600" />
                  <span className="min-w-0 flex-1">
                    <span className={`block font-medium break-words ${delSistema ? 'text-slate-500' : 'text-slate-800'}`}>{tag}</span>
                    {delSistema && <span className="block text-xs text-slate-500">La pone el sistema a quien se da de baja. No se elimina.</span>}
                  </span>
                  <span className="shrink-0 text-xs text-slate-500 tabular-nums">{enProspectos(correosPorEtiqueta.get(tag).length)}</span>
                </label>
              </li>
            );
          })}
        </ul>
        <button type="submit" disabled={elegidas.length === 0 || working} className={`${ui.btnPrimary} w-full`}>
          {working ? 'Eliminando...' : elegidas.length > 1 ? `Eliminar ${elegidas.length} etiquetas` : 'Eliminar etiqueta'}
        </button>
      </form>
    </Modal>
  );
}
