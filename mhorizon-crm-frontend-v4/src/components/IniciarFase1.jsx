import { useCallback, useEffect, useState } from 'react';
import {Loader2, Play, CalendarClock } from 'lucide-react';
import api from '../api/api';
import { ui } from '../utils/theme';
import { confirmAction, notifyError, notifySuccess } from '../utils/notify';

const fechaLarga = (iso) => iso 
    ? new Date(`${iso}T12:00:00`).toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' })
    : '';


export default function IniciarFase1({onIniciado}) {
    const [estado, setEstado] = useState(null);
    const [enviando, setEnviando] = useState(false);

    const cargar = useCallback(() => api.get('/campaign/fase1')
        .then(({data}) => setEstado(data))
        .catch(() => setEstado({ error: true })), []);
    useEffect(() => { cargar(); }, [cargar]);

    const iniciar = async () => {
        const ok = await confirmAction({
            title: '¿Iniciar la Fase 1?',
            text: `La IA enviará el primer correo a ${estado.pendientes} prospecto${estado.pendientes === 1 ? '' : 's'}. Después seguirán el flujo de fases automáticamente.`,
            confirmText: 'Sí, iniciar',
        });
        if (!ok) return;
        setEnviando(true);
        try{
            const { data } = await api.post('/campaign/fase1/iniciar');
            notifySuccess(data?.message || 'Fase 1 iniciada.');
            onIniciado?.();
        }catch (err){
            notifyError(err?.response?.data?.message || 'No se pudo iniciar la Fase 1.');
        }finally{
            setEnviando(false);
            cargar();
        }
    };

    if (!estado) return <div className={`${ui.btn} opacity-60`}><Loader2 size={16} className="animate-spin" /> Cargando...</div>;
    if (estado.error) return <p className="text-sm text-rose-600">No se pudo consultar la Fase 1.</p>;

    const { pendientes, puede_hoy, iniciada_hoy, dias, proximo_dia } = estado;
    const bloqueado = !puede_hoy || iniciada_hoy || pendientes === 0 || enviando;
    const motivo = iniciada_hoy ? 'Ya se inicio hoy.' 
        : !puede_hoy ? `Solo se puede iniciar los ${dias.join(' y ')}. Próximo: ${fechaLarga(proximo_dia)}.`
        : pendientes === 0 ? 'No hay prospectos por empezar la Fase 1.'
        : `Solo los ${dias.join(' y ')}, para respetar el cronograma.`;

    return (
        <div className="flex flex-col items-start gap-1.5">
            <button type="button" onClick={iniciar} disabled={bloqueado} className= {ui.btnPrimary} title={motivo}>
                {enviando ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                Inciar en Fase 1 <span className="tabular-nums opacity-80">{pendientes}</span>
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-50">
                <CalendarClock size={13} />
                {pendientes} prospecto{pendientes === 1 ? '' : 's'} por emepezar . {motivo}
            </span>
        </div>
    )

}