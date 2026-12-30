// Menú de Brain Streaming en la cabecera de la demo (mismo patrón que brainstreaming.tech: enlaces en línea desde 900 px y botón de menú por debajo).
// Solo despliega y repliega el menú: no lee ni escribe almacenamiento, cookies ni red.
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
