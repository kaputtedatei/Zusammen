// joinen.js – Screen "Joinen": Die Formen wandern mit der Neigung des Handys.
// Braucht in index.html VOR dieser Datei: krickel.js und neigung.js

(() => {
  const screen = document.querySelector("#joinen");
  const feld = screen.querySelector(".inseln");
  const inseln = [...feld.querySelectorAll(".insel")];
  const zufall = (min, max) => min + Math.random() * (max - min);
  const vorzeichen = () => (Math.random() < 0.5 ? -1 : 1);
  // Wer am Gerät "weniger Bewegung" eingestellt hat, bekommt stehende Formen
  const stillstehen = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Welche Rubrik wurde angetippt? Der nächste Screen kann das über window.joinRubrik abfragen.
  // (Dieser Hörer läuft vor dem Screenwechsel in app.js, die Rubrik steht also schon fest.)
  feld.addEventListener("click", e => {
    const insel = e.target.closest(".insel");
    if (insel) window.joinRubrik = insel.dataset.rubrik;
  });


  // 1. AUFSTELLEN
  let bahnen = [];   // pro Form: Platz, Neigungsverschiebung und Drehung
  let W = 0, H = 0;

  function aufstellen() {
    W = feld.clientWidth;
    H = feld.clientHeight;
    // Startplätze als Anteil der freien Breite und Höhe, damit die Formen am Anfang verteilt liegen
    const plaetze = [[0.0, 0.0], [0.95, 0.05], [0.9, 0.35], [0.0, 0.45], [0.5, 0.9]];
    bahnen = inseln.map((el, i) => {
      const w = el.offsetWidth, h = el.offsetHeight || w;
      const [px, py] = plaetze[i % plaetze.length];
      const x = (W - w) * px + zufall(-15, 15);
      const y = (H - h) * py + zufall(-15, 15);
      return {
        el, koerper: el.querySelector(".koerper"), w, h,
        x, y,                              // wo die Form gerade liegt
        basisX: x, basisY: y,              // wo sie liegt, wenn das Handy ruhig gehalten wird
        offX: 0, offY: 0,                  // wie weit die Neigung sie davon wegschiebt
        tempoX: 0, tempoY: 0,              // Geschwindigkeit dieser Verschiebung
        ampX: W * zufall(0.25, 0.55),      // wie weit sie bei voller Neigung wandert (jede Form anders weit)
        ampY: H * zufall(0.2, 0.45),
        feder: zufall(0.7, 1.3),           // kleine Zahl = träge Form, große = flinke Form
        rot: zufall(-20, 20),              // Drehung in Grad
        vr: zufall(1.5, 4) * vorzeichen()  // Drehgeschwindigkeit in Grad pro Sekunde
      };
    });
    bahnen.forEach(zeichne);
  }

  function zeichne(b) {
    b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
    b.koerper.style.transform = `rotate(${b.rot}deg)`;
  }


  // 2. MIT DER NEIGUNG WANDERN
  let laeuft = false;
  let frame = null;
  let zuletzt = 0;

  const FEDER = 40;        // wie stark eine Form ihrem Ziel folgt (größer = straffer)
  const DAEMPFUNG = 9;     // wie schnell sie sich beruhigt (kleiner = mehr Nachschwingen)

  // Wie weit darf eine Form hinausragen? (gilt bei der Neigung und beim Ziehen)
  function grenzen(b) {
    return {
      minX: -b.w * 0.3, maxX: W - b.w * 0.7,
      minY: -b.h * 0.15, maxY: H - b.h * 0.85
    };
  }

  function schritt(jetzt) {
    if (!laeuft) return;
    const dt = Math.min((jetzt - zuletzt) / 1000, 0.05);   // Sekunden seit dem letzten Bild
    zuletzt = jetzt;

    bahnen.forEach(b => {
      // Wohin will die Form bei dieser Neigung? Nach rechts gekippt = nach rechts, mehr senkrecht = nach unten.
      const zielX = Neigung.x * b.ampX;
      const zielY = Neigung.y * b.ampY;

      // Wie an einer Feder: die Form folgt ihrem Ziel mit etwas Schwung und schwingt leicht nach
      const k = FEDER * b.feder;
      b.tempoX += ((zielX - b.offX) * k - b.tempoX * DAEMPFUNG) * dt;
      b.tempoY += ((zielY - b.offY) * k - b.tempoY * DAEMPFUNG) * dt;
      b.offX += b.tempoX * dt;
      b.offY += b.tempoY * dt;

      if (!b.gehalten) {                       // eine Form, die du gerade hältst, bleibt in deiner Hand
        const g = grenzen(b);
        b.x = Math.min(g.maxX, Math.max(g.minX, b.basisX + b.offX));
        b.y = Math.min(g.maxY, Math.max(g.minY, b.basisY + b.offY));
        b.rot += b.vr * dt;                    // gedreht wird weiterhin
      }
      zeichne(b);
    });
    // Die Formen stoßen nicht aneinander. Sie schieben sich übereinander hinweg und überlappen sich.
    frame = requestAnimationFrame(schritt);
  }


  // 3. VERSCHIEBEN: Die Formen lassen sich ziehen, damit man sie ordnen kann (wie die Zettel in "Was?")
  //    Wo du eine Form loslässt, ist ihr neuer Ruheplatz. Die Neigung schiebt sie von dort weiter.
  let ebene = 10;                    // zählt hoch, damit die zuletzt berührte Form ganz oben liegt
  let klickUnterdruecken = false;    // nach dem Ziehen soll der Loslass-Klick nicht zum nächsten Screen führen

  inseln.forEach(el => {
    let startX = 0, startY = 0, versatzX = 0, versatzY = 0, bewegt = false;
    const bahnVon = () => bahnen.find(b => b.el === el);

    // Finger oder Maus greift die Form
    el.addEventListener("pointerdown", e => {
      const b = bahnVon();
      if (!b) return;
      el.setPointerCapture(e.pointerId);     // alle weiteren Bewegungen gehen an diese Form
      const f = feld.getBoundingClientRect();
      versatzX = e.clientX - f.left - b.x;   // wo genau du die Form gegriffen hast
      versatzY = e.clientY - f.top - b.y;
      startX = e.clientX;
      startY = e.clientY;
      bewegt = false;
      b.gehalten = true;
      el.classList.add("gehalten");
      el.style.zIndex = ++ebene;             // die Form liegt jetzt vor allen anderen (samt Etikett)
    });

    // Finger bewegt sich
    el.addEventListener("pointermove", e => {
      const b = bahnVon();
      if (!b || !b.gehalten) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) bewegt = true;
      if (!bewegt) return;                   // erst ab einer kleinen Bewegung gilt es als Ziehen, nicht als Tippen
      const f = feld.getBoundingClientRect();
      const g = grenzen(b);
      b.x = Math.min(g.maxX, Math.max(g.minX, e.clientX - f.left - versatzX));
      b.y = Math.min(g.maxY, Math.max(g.minY, e.clientY - f.top - versatzY));
      zeichne(b);
    });

    // Finger lässt los
    const loslassen = () => {
      const b = bahnVon();
      el.classList.remove("gehalten");
      if (!b || !b.gehalten) return;
      b.gehalten = false;
      // Der neue Ruheplatz ist dort, wo du die Form losgelassen hast (die Neigung wird herausgerechnet)
      b.basisX = b.x - b.offX;
      b.basisY = b.y - b.offY;
      if (bewegt) {
        klickUnterdruecken = true;
        setTimeout(() => { klickUnterdruecken = false; }, 60);
      }
    };
    el.addEventListener("pointerup", loslassen);
    el.addEventListener("pointercancel", loslassen);
  });

  // Ein Tipp führt zum nächsten Screen, ein Ziehen nicht.
  // "true" am Ende heißt: dieser Hörer kommt vor allen anderen Klick-Hörern dran.
  feld.addEventListener("click", e => {
    if (klickUnterdruecken) { e.stopPropagation(); e.preventDefault(); }
  }, true);


  // Die Formen bewegen sich nur, solange dieser Screen sichtbar ist
  document.addEventListener("screen", e => {
    if (e.detail !== "joinen") { laeuft = false; return; }

    if (!bahnen.length) {
      aufstellen();                      // beim ersten Öffnen: Startplätze
    } else {
      W = feld.clientWidth;
      H = feld.clientHeight;
      bahnen.forEach(b => { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight || b.w; });
    }

    Neigung.kalibriere();                // deine aktuelle Haltung ist die Ruhelage

    if (stillstehen) return;
    laeuft = true;
    zuletzt = performance.now();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(schritt);
  });
})();


/*


// joinen.js – Screen "Joinen": die Formen schweben über den Bildschirm
// Braucht in index.html VOR dieser Datei: krickel.js

(() => {
  const screen = document.querySelector("#joinen");
  const feld = screen.querySelector(".inseln");
  const inseln = [...feld.querySelectorAll(".insel")];
  const zufall = (min, max) => min + Math.random() * (max - min);
  const vorzeichen = () => (Math.random() < 0.5 ? -1 : 1);
  // Wer am Gerät "weniger Bewegung" eingestellt hat, bekommt stehende Formen
  const stillstehen = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Welche Rubrik wurde angetippt? Der nächste Screen kann das über window.joinRubrik abfragen.
  // (Dieser Hörer läuft vor dem Screenwechsel in app.js, die Rubrik steht also schon fest.)
  feld.addEventListener("click", e => {
    const insel = e.target.closest(".insel");
    if (insel) window.joinRubrik = insel.dataset.rubrik;
  });


  // 1. AUFSTELLEN
  let bahnen = [];   // pro Form: Position, Geschwindigkeit und Drehung
  let W = 0, H = 0;

  function aufstellen() {
    W = feld.clientWidth;
    H = feld.clientHeight;
    // Startplätze als Anteil der freien Breite und Höhe, damit die Formen am Anfang verteilt liegen
    const plaetze = [[0.0, 0.0], [0.95, 0.05], [0.9, 0.35], [0.0, 0.45], [0.5, 0.9]];
    bahnen = inseln.map((el, i) => {
      const w = el.offsetWidth, h = el.offsetHeight || w;
      const [px, py] = plaetze[i % plaetze.length];
      return {
        el, koerper: el.querySelector(".koerper"), w, h,
        x: (W - w) * px + zufall(-15, 15),
        y: (H - h) * py + zufall(-15, 15),
        vx: zufall(8, 18) * vorzeichen(),      // Geschwindigkeit in Pixel pro Sekunde
        vy: zufall(8, 18) * vorzeichen(),
        rot: zufall(-20, 20),                  // Drehung in Grad
        vr: zufall(1.5, 4) * vorzeichen()      // Drehgeschwindigkeit in Grad pro Sekunde
      };
    });
    bahnen.forEach(zeichne);
  }

  function zeichne(b) {
    b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
    b.koerper.style.transform = `rotate(${b.rot}deg)`;
  }


  // 2. SCHWEBEN
  let laeuft = false;
  let frame = null;
  let zuletzt = 0;

  // Wie weit darf eine Form hinausragen? (gilt beim Schweben und beim Ziehen)
  function grenzen(b) {
    return {
      minX: -b.w * 0.3, maxX: W - b.w * 0.7,
      minY: -b.h * 0.15, maxY: H - b.h * 0.85
    };
  }

  function schritt(jetzt) {
    if (!laeuft) return;
    const dt = Math.min((jetzt - zuletzt) / 1000, 0.05);   // Sekunden seit dem letzten Bild
    zuletzt = jetzt;

    bahnen.forEach(b => {
      if (!b.gehalten) {                       // eine Form, die du gerade hältst, bleibt in deiner Hand
        b.rot += b.vr * dt;
        if (!b.steht) {                        // eine verschobene Form bleibt stehen (siehe unten)
          b.x += b.vx * dt;
          b.y += b.vy * dt;

          // Am Rand drehen die Formen um. Ein Stück dürfen sie über den Rand hinausragen.
          const g = grenzen(b);
          if (b.x < g.minX) { b.x = g.minX; b.vx = Math.abs(b.vx); }
          if (b.x > g.maxX) { b.x = g.maxX; b.vx = -Math.abs(b.vx); }
          if (b.y < g.minY) { b.y = g.minY; b.vy = Math.abs(b.vy); }
          if (b.y > g.maxY) { b.y = g.maxY; b.vy = -Math.abs(b.vy); }
        }
      }
      zeichne(b);
    });
    // Die Formen stoßen nicht aneinander. Sie schweben einfach übereinander hinweg und überlappen sich.
    frame = requestAnimationFrame(schritt);
  }




  

  // 3. VERSCHIEBEN: Die Formen lassen sich ziehen, damit man sie ordnen kann (wie die Zettel in "Was?")
  const NACH_ZIEHEN_STEHEN = true;   // true: eine verschobene Form bleibt dort. false: sie schwebt danach weiter.
  let ebene = 10;                    // zählt hoch, damit die zuletzt berührte Form ganz oben liegt
  let klickUnterdruecken = false;    // nach dem Ziehen soll der Loslass-Klick nicht zum nächsten Screen führen

  inseln.forEach(el => {
    let startX = 0, startY = 0, versatzX = 0, versatzY = 0, bewegt = false;
    const bahnVon = () => bahnen.find(b => b.el === el);

    // Finger oder Maus greift die Form
    el.addEventListener("pointerdown", e => {
      const b = bahnVon();
      if (!b) return;
      el.setPointerCapture(e.pointerId);     // alle weiteren Bewegungen gehen an diese Form
      const f = feld.getBoundingClientRect();
      versatzX = e.clientX - f.left - b.x;   // wo genau du die Form gegriffen hast
      versatzY = e.clientY - f.top - b.y;
      startX = e.clientX;
      startY = e.clientY;
      bewegt = false;
      b.gehalten = true;
      el.classList.add("gehalten");
      el.style.zIndex = ++ebene;             // die Form liegt jetzt vor allen anderen (samt Etikett)
    });

    // Finger bewegt sich
    el.addEventListener("pointermove", e => {
      const b = bahnVon();
      if (!b || !b.gehalten) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) bewegt = true;
      if (!bewegt) return;                   // erst ab einer kleinen Bewegung gilt es als Ziehen, nicht als Tippen
      const f = feld.getBoundingClientRect();
      const g = grenzen(b);
      b.x = Math.min(g.maxX, Math.max(g.minX, e.clientX - f.left - versatzX));
      b.y = Math.min(g.maxY, Math.max(g.minY, e.clientY - f.top - versatzY));
      zeichne(b);
    });

    // Finger lässt los
    const loslassen = () => {
      const b = bahnVon();
      el.classList.remove("gehalten");
      if (!b || !b.gehalten) return;
      b.gehalten = false;
      if (bewegt) {
        klickUnterdruecken = true;
        setTimeout(() => { klickUnterdruecken = false; }, 60);
        if (NACH_ZIEHEN_STEHEN) b.steht = true;
      }
    };
    el.addEventListener("pointerup", loslassen);
    el.addEventListener("pointercancel", loslassen);
  });

  // Ein Tipp führt zum nächsten Screen, ein Ziehen nicht.
  // "true" am Ende heißt: dieser Hörer kommt vor allen anderen Klick-Hörern dran.
  feld.addEventListener("click", e => {
    if (klickUnterdruecken) { e.stopPropagation(); e.preventDefault(); }
  }, true);







  // Schweben nur, solange dieser Screen sichtbar ist
  document.addEventListener("screen", e => {
    if (e.detail !== "joinen") { laeuft = false; return; }

    if (!bahnen.length) {
      aufstellen();                      // beim ersten Öffnen: Startplätze
    } else {
      W = feld.clientWidth;              // danach schweben sie von dort weiter, wo sie waren
      H = feld.clientHeight;
      bahnen.forEach(b => { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight || b.w; });
    }

    if (stillstehen) return;
    laeuft = true;
    zuletzt = performance.now();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(schritt);
  });
})(); 


*/