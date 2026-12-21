// los.js – Screen "Los geht's!": fasst alles zusammen und zeigt die passenden Formen
// Braucht in index.html VOR dieser Datei: krickel.js, was.js und wann.js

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

    namen.forEach((name, i) => {
      const img = new Image();
      img.src = `bilder/${name}.svg`;
      img.alt = "";
      img.className = "form-los";
      img.setAttribute("aria-hidden", "true");

      img.onload = () => {
        const ratio = img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1;
        const w = zufall(250, 400), h = w * ratio, cut = zufall(0.3, 0.8), edge = kanten[i];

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


  // 2. ZUSAMMENFASSUNG: wird jedes Mal neu gefüllt, wenn dieser Screen erscheint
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

    const bild = screen.querySelector(".info-geschlecht");
    if (g) {
      bild.src = g.parentNode.querySelector("img").src;   // dasselbe Bild wie beim Button
      bild.alt = g.value;
      bild.hidden = false;
    } else {
      bild.hidden = true;
    }

    formenSetzen(a ? a.rubrik : "");
  });
})();