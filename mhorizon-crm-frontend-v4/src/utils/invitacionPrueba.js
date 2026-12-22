// Invitación a las pymes para probar 30 días gratis la Membresía Tributaria (Difusión > Campaña con diseño > Diseños).
// Se lee como una carta de Milton Montecé: fondo blanco, su banner como firma y, del pie, solo el enlace de baja.
// El saludo es general porque el envío no reemplaza el nombre de cada contacto
import { crearBloque } from './emailBlocks';
import { EMAIL_ASSETS } from './emailAssets';

const WEB = 'https://mhorizon.com.ec';

const CARTA = `Estimado(a) empresario(a):

Durante las últimas semanas hemos compartido información tributaria de interés empresarial. En esta ocasión, queremos ofrecerle la oportunidad de conocer directamente nuestra metodología de consultoría, aplicada a las dudas de su propia empresa.

Le invitamos a acceder durante 30 días, sin costo y sin compromiso de contratación, a nuestra Membresía Tributaria MHORIZON, diseñada para absolver consultas tributarias y contables, anticipar riesgos y respaldar las decisiones de su empresa.

Recibirá respuestas escritas con sustento normativo, análisis y opinión profesional, revisadas por un socio de MHORIZON antes de su entrega.

Podrá consultar sobre operaciones de su empresa, tratamientos tributarios, registros contables o situaciones que requieran una segunda opinión especializada. Empiece con la duda que tenga hoy: si un gasto es deducible, qué retención corresponde a un pago o cómo registrar una operación.`;

export const INVITACION_PRUEBA = {
  id: 'base-invitacion-prueba',
  nombre: 'Invitación a la prueba de 30 días',
  asunto: '30 días de respaldo tributario gratis para su empresa',
  estilos: { fondo: '#ffffff' },
  bloques: () => [
    crearBloque('parrafo', { texto: CARTA }),
    crearBloque('encabezado', { texto: 'Disfrute 30 días gratis de Membresía Tributaria', estilo: 'simple', tamano: 'mediano' }),
    crearBloque('parrafo', { texto: 'Incluye hasta 10 consultas tributarias o contables. Al terminar, la prueba se cierra sola y usted decide si continúa.' }),
    crearBloque('boton', { botones: [{ texto: 'Realice su primera consulta gratuita', url: `${WEB}/consulta-tributaria` }], alineacion: 'left' }),
    crearBloque('parrafo', { texto: `Aplican términos y condiciones de la prueba: ${WEB.replace('https://', '')}/terminos-de-uso`, tamano: 13 }),
    crearBloque('parrafo', { texto: 'Ponga al servicio de su empresa el conocimiento y respaldo de más de 20 años de experiencia profesional.\n\nSaludos cordiales,' }),
    crearBloque('imagen', { imagen: EMAIL_ASSETS.firmaMilton, alt: 'Milton Montecé, Partner Manager' }),
    crearBloque('pie', {
      botones: [], logo: '', redes: { web: '' }, botonTexto: '', copyright: '', mensaje: '', direccion: '',
      bajaTexto: 'Si no desea recibir más invitaciones, puede', bajaBoton: 'darse de baja aquí',
    }),
  ],
};
