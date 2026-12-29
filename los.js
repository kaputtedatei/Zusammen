// fasst alle Angaben aus "vorschlagen" zusammen und zeigt die passenden Formen
// braucht in index.html VOR dieser Datei: krickel.js, was.js und wann.js


(() => {
  const screen = document.querySelector("#los");
  const slots = screen.querySelectorAll(".slot");   // [0] = Aktivität, [1] = Zeit

  // Welche Form gehört zu welcher Rubrik (wie in deiner Zuordnung)
  const FORM_JE_RUBRIK = {
    musik: "pfad",
    kunst: "multieck",
    sport: "viereck",
    chillen: "kreis",
    arbeiten: "dreieck"
  };
  const ALLE_FORMEN = ["dreieck", "kreis", "multieck", "pfad", "viereck"];

  const zufall = (min, max) => min + Math.random() * (max - min);
  const mischen = arr => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };


  // 1. FORMEN: fünf Stück, angeordnet wie am Startscreen (an den Rändern, angeschnitten)
  function formenSetzen(rubrik) {
    document.querySelectorAll(".form-los").forEach(el => el.remove());

    // Bei einer bekannten Rubrik: fünfmal dieselbe Form. Sonst ("was anderes"): je eine von jeder.
    const form = FORM_JE_RUBRIK[rubrik];
    const namen = form ? Array(5).fill(form) : ALLE_FORMEN;

    const W = window.innerWidth, H = window.innerHeight, half = H / 2;
    // Jede Form bekommt eine andere Kante: 0 oben, 1 rechts oben, 2 unten, 3 links oben, 4 rechts unten
    const kanten = mischen([0, 1, 2, 3, 4]);
    // Alle Formen haben denselben Strich. Damit er überall gleich dick wirkt, richtet sich die Breite
    // jeder Form nach ihrer Größe im Intro-Layout (das Objekt "intro" steht in formen.js), mal einem gemeinsamen Faktor.
    const GROESSE_LOS = 300;   // durchschnittliche Breite einer Form in Pixeln, größer heißt alle Formen größer
    const mittelIntro = Object.values(intro).reduce((summe, f) => summe + f.size, 0) / Object.keys(intro).length / 100 * W;
    const faktor = GROESSE_LOS * zufall(0.85, 1.15) / mittelIntro;   // ein Faktor für alle Formen

    namen.forEach((name, i) => {
      const img = new Image();
      img.src = `bilder/${name}.svg`;
      img.alt = "";
      img.className = "form-los";
      img.setAttribute("aria-hidden", "true");

      img.onload = () => {
        const ratio = img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1;
        const w = intro[name].size / 100 * W * faktor, h = w * ratio, cut = zufall(0.3, 0.8), edge = kanten[i];

        let x, y;
        if (edge === 0) { x = zufall(0, W - w); y = -h * cut; }
        if (edge === 1) { x = W - w * (1 - cut); y = zufall(0, Math.max(0, half - h)); }
        if (edge === 2) { x = zufall(0, W - w); y = H - h * (1 - cut); }
        if (edge === 3) { x = -w * cut; y = zufall(0, Math.max(0, half - h)); }
        if (edge === 4) { x = W - w * (1 - cut); y = zufall(half, Math.max(half, H - h)); }

        img.style.cssText = `
          position: fixed;
          left: ${x}px; top: ${y}px;
          width: ${w}px; height: ${h}px;
          transform: rotate(${zufall(0, 360)}deg);
          pointer-events: none;
          z-index: -1;
        `;
        document.body.appendChild(img);
      };
    });
  }


  // 2. VERSTREUEN: Die Stücke liegen schräg und zufällig verteilt, aber immer in dieser Reihenfolge
  // von oben nach unten: so, wie sie in der HTML stehen (Aktivität, Zeit, Name, Geschlecht, Alter)
  function verstreue() {
    const feld = screen.querySelector(".inhalt");
    const W = feld.clientWidth, H = feld.clientHeight;
    const stuecke = [...feld.querySelectorAll(".stueck")]
      .filter(s => s.offsetWidth > 0);   // leere Stücke (z. B. ohne Geschlecht) auslassen

    // Neigung und Platzbedarf jedes Stücks (gedreht braucht es etwas mehr Platz)
    const masse = stuecke.map(s => {
      const w = s.offsetWidth, h = s.offsetHeight;
      const grad = zufall(-10, 10);
      const rad = Math.abs(grad) * Math.PI / 180;
      return {
        w, h, grad,
        bw: w * Math.cos(rad) + h * Math.sin(rad),
        bh: w * Math.sin(rad) + h * Math.cos(rad)
      };
    });

    // Gleichmäßige Abstände: der freie Platz wird auf alle Stücke verteilt, aber höchstens
    // 10 % der Höhe pro Abstand. Bleibt mehr übrig, steht die Gruppe einfach mittig.
    const n = masse.length;
    const summeH = masse.reduce((summe, m) => summe + m.bh, 0);
    const frei = Math.max(0, H - summeH);
    const luecke = Math.min(frei / (n + 1), H * 0.1);
    // Jeder Abstand ist ein bisschen anders (75 bis 125 %), damit es nicht starr wirkt
    const abstaende = masse.slice(1).map(() => luecke * (0.75 + Math.random() * 0.5));
    const gesamt = summeH + abstaende.reduce((a, b) => a + b, 0);
    let y = Math.max(0, (H - gesamt) / 2);

    // Zickzack: abwechselnd links und rechts. Womit es beginnt, entscheidet der Zufall.
    const startLinks = Math.random() < 0.5;

    stuecke.forEach((s, i) => {
      const m = masse[i];
      const istLinks = (i % 2 === 0) === startLinks;
      const freiX = Math.max(0, W - m.bw);                  // so viel Spielraum gibt es nach links und rechts
      const x = istLinks ? freiX * zufall(0, 0.3)           // linkes Drittel
                         : freiX * zufall(0.7, 1);          // rechtes Drittel
      s.style.left = x + (m.bw - m.w) / 2 + "px";
      s.style.top = y + (m.bh - m.h) / 2 + "px";
      s.style.setProperty("--rot", m.grad + "deg");
      s.style.animationDelay = i * 90 + "ms";               // nacheinander aufspringen, von oben nach unten
      y += m.bh + (abstaende[i] || 0);
    });
  }



  // 3. ZUSAMMENFASSUNG: wird jedes Mal neu gefüllt, wenn dieser Screen erscheint
  document.addEventListener("screen", e => {
    if (e.detail !== "los") return;

    // Aktivität (aus "Was?") und Zeit (aus dem Satz in "Wann?")
    const a = gewaehlteAktivitaet();
    const zeit = document.querySelector("#slot-wann .zeit-oben");
    zettelIn(slots[0], a ? a.text : "", a ? a.rubrik : "", "");
    zettelIn(slots[1], zeit ? zeit.textContent.trim() : "", "", "zeit-oben");

    // Name, Alter und Geschlecht (aus "Über mich")
    const name = document.querySelector('#ich input[name="name"]').value.trim();
    const alter = document.querySelector('#ich input[name="alter"]').value.trim();
    const g = document.querySelector('#ich input[name="geschlecht"]:checked');
    screen.querySelector(".info-name").textContent = name;
    screen.querySelector(".info-alter").textContent = alter;

    // Geschlecht: das Symbol vom Button in "Über mich" wird kopiert (egal ob <img> oder <svg>).
    // "svg:not(.krickel)" überspringt den handgezeichneten Rand, der ebenfalls ein SVG ist.
    const symbol = screen.querySelector(".info-geschlecht");
    symbol.innerHTML = "";
    const quelle = g ? g.parentNode.querySelector("img, svg:not(.krickel)") : null;
    if (quelle) symbol.appendChild(quelle.cloneNode(true));
    else if (g) console.warn("Im Geschlechter-Button liegt kein Symbol (<img> oder <svg>).");

    formenSetzen(a ? a.rubrik : "");
    verstreue();
  });
})();