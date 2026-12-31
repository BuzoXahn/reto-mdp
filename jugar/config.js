/* =========================================================
   CONFIGURACIÓN DE RETO MDP — lo único que necesitas editar
   ========================================================= */
window.MDP_CONFIG = {
  // Tu canal (se usa cuando una pregunta no tiene link de video)
  canalUrl: "https://www.youtube.com/@Miercolesdepreguntas",

  // Página con tu política de privacidad (obligatoria para las tiendas).
  // Publica el archivo privacidad.html en cualquier hosting y pon aquí su URL.
  privacidadUrl: "https://buzoxahn.github.io/reto-mdp/privacidad.html",

  // URL pública de tu preguntas.json (GitHub Pages, Firebase Hosting, tu backend…).
  // Si está vacío, la app usa solo la copia que viene incluida en la app.
  // Si tiene URL, la app la descarga al abrir y guarda la última copia
  // para cuando no haya internet. Así agregas preguntas SIN publicar actualización.
  // Fecha del Reto del día #1 (AAAA-MM-DD). También se puede cambiar desde preguntas.json con "inicioReto".
  inicioReto: "2026-12-30",
  retoUrl: "https://buzoxahn.github.io/reto-mdp/jugar/",

  preguntasUrl: "https://buzoxahn.github.io/reto-mdp/preguntas.json",

  // ---------- AdMob ----------
  // true = anuncios de PRUEBA de Google (úsalo mientras desarrollas y en la prueba cerrada).
  // Antes de publicar en producción: pon false y llena tus IDs reales de AdMob.
  // Nunca hagas clic en tus propios anuncios reales: Google puede suspender tu cuenta.
  anunciosDePrueba: true,
  admob: {
    android: {
      recompensa: "ca-app-pub-6542077082910867/3620285301",   // Comodín 15 segundos
      banner:     "ca-app-pub-6542077082910867/1173397003"    // Banner inicio
    },
    ios: {
      recompensa: "ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX",
      banner:     "ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX"
    }
  }
};
