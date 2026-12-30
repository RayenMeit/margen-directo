// Cabecera de Brain Streaming en la demo y el juego (R34): menú desplegable por debajo de 900 px y selector ES/EN de la cabecera, la barra y el pie legal.
// Solo cambia el texto de esos tres bloques (data-es / data-en) y no lo guarda: no lee ni escribe almacenamiento, cookies ni red. El contenido de la demo y del juego está solo en español.
const boton = document.querySelector('.bh-burger');
const menu = document.getElementById('bh-menu');
if (boton && menu) {
  const cerrar = (devolverFoco) => {
    menu.classList.remove('open');
    boton.setAttribute('aria-expanded', 'false');
    if (devolverFoco) boton.focus();
  };
  boton.addEventListener('click', () => {
    const abierto = menu.classList.toggle('open');
    boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
  });
  menu.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('a')) cerrar(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) cerrar(true); });
}
const aplicar = (idioma) => {
  document.querySelectorAll('[data-chrome]').forEach((bloque) => {
    bloque.setAttribute('lang', idioma);
    bloque.querySelectorAll('[data-' + idioma + ']').forEach((el) => {
      const destino = el.querySelector(':scope > span:not([aria-hidden])') || el;
      destino.textContent = el.getAttribute('data-' + idioma);
    });
  });
  document.querySelectorAll('.bh-lang button').forEach((b) => b.setAttribute('aria-pressed', b.getAttribute('data-set') === idioma ? 'true' : 'false'));
};
document.querySelectorAll('.bh-lang button').forEach((b) => b.addEventListener('click', () => aplicar(b.getAttribute('data-set'))));
