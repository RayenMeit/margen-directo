// El ejemplo y el juego viven en brainstreaming.tech. Los enlaces ya enviados a app.brainstreaming.tech/demo/, /demo/cookies/ y /juego/
// siguen funcionando: pasan a la misma ruta de la web con sus parámetros (utm, ed, reto, dep) y su ancla.
// La raíz (acceso privado) no carga este archivo. En local no hace nada.
(function () {
  if (location.hostname !== 'app.brainstreaming.tech') return;
  var ruta = /^\/(demo\/cookies|demo|juego)(?=\/|$)/.exec(location.pathname);
  if (ruta) location.replace('https://brainstreaming.tech/' + ruta[1] + '/' + location.search + location.hash);
})();
