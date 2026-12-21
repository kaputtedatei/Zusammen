// wann.js – Screen "Wann?": Zeit wählen (antippen oder nach oben in den Satz ziehen)
// Braucht: krickel.js und was.js müssen in index.html VOR dieser Datei stehen.
 
// Alles steht in (() => { ... })(), einem eigenen abgeschlossenen Bereich.
// So kann kein Name mit einer anderen Datei kollidieren (wie vorhin bei "rand").
(() => {
  const screen = document.querySelector("#wann");
  const slotWas = screen.querySelector("#slot-was");
  const slotWann = screen.querySelector("#slot-wann");
  const satzOben = screen.querySelector(".satz-oben");
  const zeiten = [...screen.querySelectorAll(".zeit")];
  let gewaehlteZeit = null;   // das Wort, das gerade gewählt ist (oder null)
 
 
  // 1. ZETTEL IM SATZ
  // Legt in einem Slot einen frischen Zettel an (oder leert den Slot, wenn kein Text da ist).
  // Jedes Mal ein neuer Zettel, damit der Krickel-Rand zur aktuellen Farbe passt.
  function zettelIn(slot, text, rubrik, extraKlasse) {
    slot.innerHTML = "";
    if (!text) return;
    const z = document.createElement("div");
    z.className = "zettel-oben " + extraKlasse;
    z.textContent = text;
    if (rubrik) z.dataset.rubrik = rubrik;
    slot.appendChild(z);
    krickel(z, "zettel");
    window.zettelIn = zettelIn;   // macht die Funktion auch für los.js nutzbar
  }
 
  // Sobald dieser Screen gezeigt wird, holen wir die Aktivität aus dem Screen "Was?".
  // gewaehlteAktivitaet() steht in was.js und liefert z. B. { text: "Yoga", rubrik: "sport" }.
  document.addEventListener("screen", e => {
    if (e.detail !== "wann") return;
    const a = gewaehlteAktivitaet();
    zettelIn(slotWas, a ? a.text : "", a ? a.rubrik : "", "");
  });
 
 
  // 2. WALZE
  const walze = screen.querySelector(".walze");
  const band = screen.querySelector(".walze-band");
  // Jede Zeile bekommt ihren eigenen handgezeichneten Rahmen
  zeiten.forEach(z => krickel(z, "klein"));

  let zeile = 0;          // Höhe einer Zeile in Pixeln (wird gemessen, sobald der Screen sichtbar ist)
  let y = 0;              // aktuelle Verschiebung des Bandes
  let animation = null;   // läuft gerade eine Animation?
  let drag = null;        // merkt sich die Bewegung, solange du wischst

  // Verschiebung, bei der Zeile i genau in der Mitte (Position 3 von 5) steht
  const yFuer = i => (2 - i) * zeile;

  // Welche Zeile steht bei dieser Verschiebung am nächsten an der Mitte?
  const indexFuer = pos =>
    Math.max(0, Math.min(zeiten.length - 1, Math.round((2 * zeile - pos) / zeile)));

  // Verschiebt das Band. Die Zeile in der Mitte ist am größten, kräftigsten und hat einen Rahmen.
  // Auch die Nachbarn direkt darüber und darunter haben einen Rahmen, alle weiter entfernten nicht.
  function setzeY(neu) {
    y = neu;
    band.style.transform = `translateY(${y}px)`;
    zeiten.forEach((z, i) => {
      const abstand = Math.abs(y + i * zeile - 2 * zeile) / zeile;   // 0 = genau in der Mitte, 1 = Nachbar
      const t = Math.min(abstand, 2) / 2;
      z.style.setProperty("--s", 1 - 0.4 * t);                       // Größe
      z.style.setProperty("--o", 1 - 0.75 * t);                      // Deckkraft der Schrift
      // Rahmen: bis Abstand 1 voll sichtbar, danach blendet er bis Abstand 1,6 aus
      z.style.setProperty("--r", Math.max(0, Math.min(1, (1.6 - abstand) / 0.6)));
    });
  }

  // Gleitet in "dauer" Millisekunden zu zielY und schwingt dabei leicht über (wie ein Einrasten)
  function gleiteZu(zielY, dauer, danach) {
    cancelAnimationFrame(animation);
    const startY = y, t0 = performance.now();
    const c1 = 1.70158, c3 = c1 + 1;
    const schritt = jetzt => {
      const t = Math.min((jetzt - t0) / dauer, 1);
      const e = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);   // "easeOutBack"
      setzeY(startY + (zielY - startY) * e);
      if (t < 1) animation = requestAnimationFrame(schritt);
      else if (danach) danach();
    };
    animation = requestAnimationFrame(schritt);
  }

  // Lässt Zeile i in der Mitte einrasten
  function rasteEin(i, dauer = 600) {
    i = Math.max(0, Math.min(zeiten.length - 1, i));
    gleiteZu(yFuer(i), dauer, () => bestaetige(zeiten[i]));
  }

  // Die Zeile ist eingerastet: Fenster füllt sich, die Zeit erscheint im Satz oben
  function bestaetige(zeit) {
    walze.classList.add("rastet", "fertig");
    if (navigator.vibrate) navigator.vibrate(12);   // kurzes Klacken am Handy (nur Android)
    if (zeit === gewaehlteZeit) return;
    if (gewaehlteZeit) gewaehlteZeit.classList.remove("gewaehlt");
    gewaehlteZeit = zeit;
    zeit.classList.add("gewaehlt");
    zettelIn(slotWann, zeit.textContent.trim(), "", "zeit-oben");
  }

  // Sobald der Screen sichtbar wird: Zeilenhöhe messen und die Walze an ihren Platz setzen
  document.addEventListener("screen", e => {
    if (e.detail !== "wann") return;
    zeile = zeiten[0].offsetHeight;
    setzeY(yFuer(gewaehlteZeit ? zeiten.indexOf(gewaehlteZeit) : 0));
    walze.classList.toggle("rastet", Boolean(gewaehlteZeit));
  });


  // 3. WISCHEN
  walze.addEventListener("pointerdown", e => {
    zeile = zeiten[0].offsetHeight;
    cancelAnimationFrame(animation);          // eine laufende Bewegung wird angehalten
    walze.setPointerCapture(e.pointerId);
    walze.classList.remove("rastet");         // das Fenster leert sich wieder
    drag = { startY: e.clientY, startPos: y, bewegt: false, proben: [{ t: e.timeStamp, y: e.clientY }] };
  });

  walze.addEventListener("pointermove", e => {
    if (!drag) return;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dy) > 6) drag.bewegt = true;
    let neu = drag.startPos + dy;
    // Am oberen und unteren Ende gibt die Walze nur zäh nach (Gummiband)
    const oben = yFuer(0), unten = yFuer(zeiten.length - 1);
    if (neu > oben) neu = oben + (neu - oben) * 0.35;
    if (neu < unten) neu = unten + (neu - unten) * 0.35;
    setzeY(neu);
    // Die letzten 100 Millisekunden merken, um die Geschwindigkeit zu messen
    drag.proben.push({ t: e.timeStamp, y: e.clientY });
    drag.proben = drag.proben.filter(p => e.timeStamp - p.t < 100);
  });

  walze.addEventListener("pointerup", e => {
    if (!drag) return;
    const d = drag;
    drag = null;

    // Antippen: die angetippte Zeile rastet ein
    if (!d.bewegt) {
      const r = walze.getBoundingClientRect();
      rasteEin(Math.floor((e.clientY - r.top - y) / zeile));
      return;
    }

    // Wischen: Geschwindigkeit in Pixel pro Millisekunde
    const erste = d.proben[0], letzte = d.proben[d.proben.length - 1];
    const v = letzte.t > erste.t ? (letzte.y - erste.y) / (letzte.t - erste.t) : 0;
    // Je schneller der Wisch, desto weiter dreht die Walze noch (und desto länger dauert es)
    const ziel = y + v * 350;
    rasteEin(indexFuer(ziel), 500 + Math.min(Math.abs(v), 3) * 300);
  });

  walze.addEventListener("pointercancel", () => {
    if (!drag) return;
    drag = null;
    rasteEin(indexFuer(y));
  });
})();
 