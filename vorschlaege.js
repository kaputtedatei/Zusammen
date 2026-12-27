// vorschlaege.js – Screen "Vorschläge": die Kartentreppe einer Rubrik
// Braucht in index.html VOR dieser Datei: krickel.js, wann.js (wegen zettelIn), vorschlaege-daten.js

(() => {
  const screen = document.querySelector("#vorschlaege");
  const kopf = screen.querySelector("#vorschlaege-kopf");
  const treppe = screen.querySelector(".treppe");
  const vorlage = document.querySelector("#karte-vorlage");
  const MAX_KARTEN = 8;   // so viele Karten liegen höchstens auf der Treppe

  let liste = [];       // die Vorschläge, die gerade gezeigt werden
  let karten = [];      // ihre Karten (Nummer 0 = die vorderste)
  let restTops = [];    // Oberkante jeder Karte im Ruhezustand, in Pixeln
  let aktiv = 0;        // welche Karte liegt gerade oben? 0 = die vorderste, die bleibt unten
  let bereitTimer = null;
  const hash = text => [...text].reduce((summe, z) => summe + z.charCodeAt(0), 0);


  // 1. AUFBAU: wird jedes Mal ausgeführt, wenn der Screen erscheint
  function baue(rubrik) {
    const schluessel = RUBRIK_INFO[rubrik] ? rubrik : "musik";   // falls jemand direkt hierher kommt
    const info = RUBRIK_INFO[schluessel];
    screen.dataset.rubrik = schluessel;   // damit das CSS den Hintergrund in der Rubrikfarbe färben kann

    // Oben die Rubrik als Zettel in ihrer Farbe
    // Der Zettel wird jedes Mal neu angelegt, damit der Rand zur Rubrikfarbe passt
    kopf.innerHTML = "";
    const zettel = document.createElement("div");
    zettel.className = "zettel-oben";           // Aussehen und Farbe kommen aus wann.css
    zettel.dataset.rubrik = schluessel;
    zettel.textContent = info.name;
    kopf.appendChild(zettel);
    krickel(zettel, "zettel");

    // Die Vorschläge dieser Rubrik, die früheste Zeit zuerst
    liste = VORSCHLAEGE
      .filter(v => v.rubrik === schluessel)
      .sort((a, b) => ZEITEN.indexOf(a.wann) - ZEITEN.indexOf(b.wann))
      .slice(0, MAX_KARTEN);

    clearTimeout(bereitTimer);
    treppe.innerHTML = "";
    aktiv = 0;
    window.gewaehlterVorschlag = liste[0] || null;   // der nächste Screen kann das abfragen

    if (!liste.length) {
      treppe.innerHTML = '<p class="leer">Hier ist noch nichts los.</p>';
      karten = [];
      return;
    }

    karten = liste.map((v, i) => {
      const k = vorlage.content.firstElementChild.cloneNode(true);
      k.style.setProperty("--i", i);
      k.style.setProperty("--dreh", (hash(v.was) % 70) - 35);   // jede Karte hat ihre eigene Schräglage
      k.style.zIndex = liste.length - i;                        // die vorderste liegt oben
      k.querySelector(".was").textContent = v.was;
      k.querySelector(".wann").textContent = v.wann;
      k.querySelector(".wer").textContent = `${v.name}, ${v.alter}`;
      k.querySelector(".karte-form").src = `bilder/${info.form}.svg`;
      treppe.appendChild(k);
      krickel(k, "zettel");                                                  // handgezeichneter Rand
      krickel(k.querySelector(".karte-titel"), "klein", { linie: true });   // Unterstreichung
      return k;
    });

    messen();

    // Die Unterstreichungen werden gezeichnet, solange die Karten noch gerade liegen.
    // Erst danach (kurze Pause) fahren die Karten ein und ordnen sich zur Treppe.
    bereitTimer = setTimeout(() => karten.forEach(k => k.classList.add("bereit")), 80);
  }

  document.addEventListener("screen", e => {
    if (e.detail === "vorschlaege") baue(window.joinRubrik);   // joinRubrik setzt joinen.js beim Antippen
  });


  // 2. MESSEN: wo liegt die Oberkante jeder Karte, wenn keine hochgezogen ist?
  // Das rechnen wir aus den Zahlen in der HTML (--stufe, --skala usw.), damit sich beim Wischen nichts verschiebt.
  function messen() {
    const vw = window.innerWidth / 100;
    const cs = getComputedStyle(treppe);
    const zahl = name => parseFloat(cs.getPropertyValue(name));
    const stufe = zahl("--stufe") * vw, skala = zahl("--skala");
    const hoehe = zahl("--kh") * vw, unten = zahl("--unten") * vw;
    const basis = treppe.getBoundingClientRect().bottom - unten;   // Unterkante der vordersten Karte
    restTops = karten.map((_, i) => basis - i * stufe - hoehe * (1 - i * skala));
  }
  window.addEventListener("resize", () => { if (karten.length) messen(); });

  // Welche Karte gehört zu dieser Höhe? Die vorderste, deren Oberkante über dem Finger liegt.
  function indexBei(y) {
    for (let i = 0; i < restTops.length; i++) if (y >= restTops[i]) return i;
    return restTops.length - 1;
  }


  // 3. WISCHEN: Der Finger gleitet über die Streifen, die Karte darunter fährt nach vorn
  // Legt eine Karte auf eine Stufe der Treppe (0 = ganz vorn) und passt ihre Ebene an
  function setzeStufe(karte, stufe) {
    karte.style.setProperty("--i", stufe);
    karte.style.zIndex = liste.length - stufe;
  }

  function waehle(i) {
    if (i === aktiv) return;
    // Erst liegt jede Karte wieder auf ihrer eigenen Stufe
    karten.forEach((k, n) => { setzeStufe(k, n); k.classList.remove("oben"); });
    aktiv = i;
    if (i > 0) {
      // Die berührte Karte und die vorderste tauschen die Plätze: nichts wird verdeckt
      setzeStufe(karten[i], 0);
      setzeStufe(karten[0], i);
      karten[i].classList.add("oben");
    }
    window.gewaehlterVorschlag = liste[i];
    if (navigator.vibrate) navigator.vibrate(8);   // kurzes Klicken am Handy (nur Android)
  }

  let scrubbt = false, bewegt = false, startX = 0, startY = 0;

  treppe.addEventListener("pointerdown", e => {
    if (!karten.length) return;
    treppe.setPointerCapture(e.pointerId);
    startX = e.clientX;
    startY = e.clientY;
    bewegt = false;
    // Scrubben beginnt nur in den Streifen oberhalb der vordersten Karte.
    // Wer auf die vordere Karte tippt, verschiebt nichts.
    scrubbt = e.clientY < restTops[0];
    if (scrubbt) waehle(indexBei(e.clientY));
  });

  treppe.addEventListener("pointermove", e => {
    if (!treppe.hasPointerCapture(e.pointerId) || !karten.length) return;
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) bewegt = true;
    if (e.clientY < restTops[0]) scrubbt = true;   // der Finger ist in die Streifen gewandert
    if (scrubbt) waehle(indexBei(e.clientY));
  });

  treppe.addEventListener("pointerup", () => {
    // Ein Tipp auf die vorderste oder hochgezogene Karte öffnet später die Detailansicht
    // (den Screen "detail" gibt es noch nicht, dann passiert nichts).
    if (karten.length && !scrubbt && !bewegt) zeige("detail");
    scrubbt = false;
  });
})();