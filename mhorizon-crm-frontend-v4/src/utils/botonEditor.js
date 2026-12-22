// Botones del editor de "Correo personal". En el editor son una sola pieza (se crean y se cambian desde su ventana, no se
// escribe dentro); al enviar se convierten en el mismo botón con código de las campañas, que Outlook muestra sin deformar
import { Quill } from 'react-quill-new';
import { COLORES_BOTON, botonPersonal, enlaceSeguro, esc } from './emailBlocks';

const CLASE = 'mh-boton';
const BlockEmbed = Quill.import('blots/block/embed');
const Delta = Quill.import('delta');

const limpio = (v) => ({
  texto: String(v?.texto || '').trim(),
  url: enlaceSeguro(v?.url),
  color: COLORES_BOTON[v?.color] ? v.color : 'naranja',
  posicion: v?.posicion === 'centro' ? 'centro' : 'izquierda',
});
const leer = (nodo) => limpio(nodo.dataset);

class BotonBlot extends BlockEmbed {
  static blotName = 'boton';
  static tagName = 'DIV';
  static className = CLASE;

  static create(valor) {
    const nodo = super.create();
    const b = limpio(valor);
    Object.assign(nodo.dataset, b);
    nodo.setAttribute('contenteditable', 'false');
    const cara = document.createElement('span');
    cara.textContent = b.texto;
    cara.style.backgroundColor = COLORES_BOTON[b.color];
    nodo.append(cara);
    return nodo;
  }

  static value(nodo) { return leer(nodo); }
}
Quill.register(BotonBlot, true);

// Botón de la barra del editor: con palabra, porque un ícono solo no dice que crea un botón
Quill.import('ui/icons').boton = '<span>Botón</span>';
export const EVENTO_BOTON = 'mh-crear-boton';
export function pedirBoton() { this.quill.root.dispatchEvent(new CustomEvent(EVENTO_BOTON, { bubbles: true })); }

// El botón que se pulsó dentro del editor, con su lugar en el texto; null si se pulsó otra cosa
export function botonPulsado(quill, destino) {
  const nodo = destino.closest?.(`.${CLASE}`);
  const blot = nodo && Quill.find(nodo);
  return blot ? { indice: quill.getIndex(blot), valor: leer(nodo) } : null;
}
export function ponerBoton(quill, { indice, reemplaza }, valor) {
  const cambio = new Delta().retain(indice);
  if (reemplaza) cambio.delete(1);
  // Dentro de un párrafo, lo que está antes queda en su propia línea (con su formato) y lo que sigue, debajo del botón
  const [linea, posicion] = quill.getLine(indice);
  const parte = !reemplaza && posicion > 0;
  const formatos = linea.formats();
  if (parte) cambio.insert('\n', formatos);
  cambio.insert({ boton: limpio(valor) });
  // Al final de una lista o de un título, la línea que queda debajo empieza como texto normal
  if (parte && posicion === linea.length() - 1) cambio.retain(1, Object.fromEntries(Object.keys(formatos).map(k => [k, null])));
  quill.updateContents(cambio, 'user');
  quill.setSelection(indice + (parte ? 2 : 1), 0, 'silent');
}
export function quitarBoton(quill, indice) {
  quill.deleteText(indice, 1, 'user');
  quill.setSelection(indice, 0, 'silent');
}

// HTML con el que el editor reconoce un botón (para reutilizar un correo ya enviado)
export const botonHtml = (valor) => {
  const b = limpio(valor);
  return `<div class="${CLASE}" data-texto="${esc(b.texto)}" data-url="${esc(b.url)}" data-color="${b.color}" data-posicion="${b.posicion}"></div>`;
};
// Al enviar: cada botón del editor pasa a ser el botón del correo
export function conBotones(html) {
  if (!html.includes(`class="${CLASE}"`)) return html;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll(`.${CLASE}`).forEach(nodo => { const b = leer(nodo); nodo.outerHTML = b.texto ? botonPersonal(b) : ''; });
  return doc.body.innerHTML;
}
