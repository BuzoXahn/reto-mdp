/* =========================================================
   Puente con funciones nativas (Capacitor).
   En el navegador todo funciona igual, con anuncios simulados.
   ========================================================= */
(function () {
  const C = window.Capacitor;
  const plataforma = C && C.getPlatform ? C.getPlatform() : "web";
  const esNativo = plataforma === "android" || plataforma === "ios";
  const cfg = window.MDP_CONFIG || {};

  // IDs de prueba oficiales de Google (siempre muestran anuncios de prueba)
  const PRUEBA = {
    android: { recompensa: "ca-app-pub-3940256099942544/5224354917", banner: "ca-app-pub-3940256099942544/9214589741" },
    ios:     { recompensa: "ca-app-pub-3940256099942544/1712485313", banner: "ca-app-pub-3940256099942544/2435281174" }
  };
  const ids = esNativo ? (cfg.anunciosDePrueba ? PRUEBA[plataforma] : cfg.admob[plataforma]) : null;

  const P = (nombre) => (esNativo && C.registerPlugin ? C.registerPlugin(nombre) : null);
  const Haptics = P("Haptics"), Share = P("Share"), AdMob = P("AdMob"),
        StatusBar = P("StatusBar"), SplashScreen = P("SplashScreen"), App = P("App");

  let admobListo = false, bannerVisible = false, sinPersonalizar = false, privacidadRequerida = false, ganoRecompensa = false;

  const errores = [];
  function aviso(msg) {               // solo con anuncios de prueba: muestra qué falló
    errores.push(msg); console.warn("[Reto MDP]", msg);
    if (cfg.anunciosDePrueba && typeof window.toast === "function") window.toast(msg);
  }
  const txt = (e) => (e && (e.message || e.errorMessage || e.code)) || String(e);

  async function iniciar() {
    if (!esNativo) return;
    try { await StatusBar.setStyle({ style: "DARK" }); } catch (e) {}
    try { await SplashScreen.hide(); } catch (e) {}

    // 1) Consentimiento (UMP). Si falla, NO bloquea los anuncios: se sigue sin él.
    //    En México normalmente no aparece formulario. Con el ID de prueba de Google
    //    a veces falla porque la cuenta no tiene configurado "Privacidad y mensajería".
    try {
      let info = await AdMob.requestConsentInfo();
      if (info.isConsentFormAvailable && info.status === "REQUIRED") info = await AdMob.showConsentForm();
      privacidadRequerida = info.privacyOptionsRequirementStatus === "REQUIRED";
    } catch (e) { console.warn("[Reto MDP] Consentimiento no disponible:", txt(e)); }

    // 2) iOS: permiso de rastreo (App Tracking Transparency)
    if (plataforma === "ios") {
      try {
        const st = await AdMob.trackingAuthorizationStatus();
        if (st.status === "notDetermined") await AdMob.requestTrackingAuthorization();
        const st2 = await AdMob.trackingAuthorizationStatus();
        sinPersonalizar = st2.status !== "authorized";
      } catch (e) { sinPersonalizar = true; }
    }

    // 3) Iniciar AdMob
    try {
      await AdMob.initialize({});
      AdMob.addListener("onRewardedVideoAdReward", () => { ganoRecompensa = true; });
      admobListo = true;
      prepararRecompensa();
    } catch (e) { aviso("AdMob no inició: " + txt(e)); }
  }

  let recompensaLista = null;
  function prepararRecompensa() {
    if (!admobListo) return;
    recompensaLista = AdMob.prepareRewardVideoAd({ adId: ids.recompensa, npa: sinPersonalizar })
      .then(() => true).catch((e) => { aviso("Anuncio con recompensa no cargó: " + txt(e)); return false; });
  }

  /* Muestra un anuncio con recompensa. Resuelve true si el jugador ganó la recompensa. */
  async function anuncioRecompensa(simulado) {
    if (!esNativo) return simulado();                     // navegador: anuncio simulado
    if (!admobListo) return false;
    const ok = recompensaLista ? await recompensaLista : false;
    if (!ok) { prepararRecompensa(); return false; }
    try {
      ganoRecompensa = false;
      const r = await AdMob.showRewardVideoAd();
      return ganoRecompensa || !!(r && r.amount > 0);
    } catch (e) { return false; }
    finally { prepararRecompensa(); }
  }

  async function banner(mostrar) {
    if (!esNativo || !admobListo) return;
    try {
      if (mostrar && !bannerVisible) {
        await AdMob.showBanner({ adId: ids.banner, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, npa: sinPersonalizar });
        bannerVisible = true;
      } else if (!mostrar && bannerVisible) {
        await AdMob.removeBanner(); bannerVisible = false;
      }
    } catch (e) { bannerVisible = false; if (mostrar) aviso("Banner no cargó: " + txt(e)); }
  }

  async function opcionesPrivacidad() {
    if (!esNativo || !admobListo) return false;
    try { await AdMob.showPrivacyOptionsForm(); return true; } catch (e) { return false; }
  }

  function vibrar(tipo) {
    if (!Haptics) { try { navigator.vibrate && navigator.vibrate(tipo === "error" ? [40, 60, 40] : 12); } catch (e) {} return; }
    if (tipo === "toque") Haptics.impact({ style: "LIGHT" }).catch(() => {});
    else Haptics.notification({ type: tipo === "error" ? "ERROR" : "SUCCESS" }).catch(() => {});
  }

  /* Compartir: hoja nativa del teléfono; en navegador copia al portapapeles. */
  async function compartir(texto) {
    if (Share) {
      try { await Share.share({ text: texto, dialogTitle: "Compartir resultado" }); return "compartido"; }
      catch (e) { return "cancelado"; }
    }
    try { await navigator.clipboard.writeText(texto); return "copiado"; } catch (e) { return "error"; }
  }

  // Links de reto (retomdp://reto?r=... o https://.../jugar/?r=...) que abren la app
  function alAbrirLink(cb) {
    if (!esNativo || !App) return;
    try { App.addListener("appUrlOpen", (e) => e && e.url && cb(e.url)); } catch (e) {}
    try { App.getLaunchUrl().then((r) => r && r.url && cb(r.url)).catch(() => {}); } catch (e) {}
  }

  window.Nativo = { esNativo, plataforma, errores, get admobListo() { return admobListo; }, get privacidadRequerida() { return privacidadRequerida; }, iniciar, anuncioRecompensa, banner, opcionesPrivacidad, vibrar, compartir, alAbrirLink };
})();
