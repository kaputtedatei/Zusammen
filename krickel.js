// zeichnet krickelige Linien und wendet diese auf Elemente an



// 1. EINSTELLUNGEN
const STILE = {
  gross: { step: 1,   jitter: 2, width: 2.5, gap: -1 },
  klein: { step: 0.5, jitter: 1, width: 1.5, gap: 4 },
  menu:  { step: 0.1, jitter: 4, width: 0.5, gap: 4, gefuellt: true },
  zettel: { step: 0.5, jitter: 1, width: 1.5, gap: 4, gefuellt: true },
  tabelle: { step: 0.5, jitter: 0.8, width: 1, gap: 4 }
};






// 2. DIE FUNKTION
// el = das Element, stil = Name aus STILE, optionen = einzelne Werte überschreiben
function krickel(el, stil, optionen = {}) {
  // u = 1 bei 400px Breite, nach oben begrenzt, damit es am Laptop nicht riesig wird
  const u = Math.min(window.innerWidth, 800) / 400;

  // Stil und Überschreibungen zusammenführen, dann mit u skalieren
  const s = { ...STILE[stil], ...optionen };
  const step = s.step * u, jitter = s.jitter * u, width = s.width * u, gap = s.gap * u;
  const inset = width / 2 + jitter;   // Abstand nach innen, damit nichts abgeschnitten wird

  // Füllung: bei "menu" wird die Hintergrundfarbe des Buttons in den Rahmen verschoben
  let fuellung = "none", strich = "currentColor";
  if (s.gefuellt) {
    const bg = getComputedStyle(el).backgroundColor;
    if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") { fuellung = bg; strich = bg; }
    el.style.setProperty("background-color", "transparent", "important");
    el.style.isolation = "isolate";   // Rahmen bleibt hinter dem Text, aber im Button
    const randFarbe = getComputedStyle(el).getPropertyValue("--rand").trim();
    if (randFarbe) strich = randFarbe;   // eigene Randfarbe aus dem CSS (--rand)
  }

  // Ein SVG mit einem leeren Pfad ans Ende des Elements hängen
  const zIndex = s.gefuellt ? "style='z-index:-1'" : "";
  el.insertAdjacentHTML("beforeend",
    `<svg class="krickel" ${zIndex}>
       <path fill="${fuellung}" stroke="${strich}" stroke-width="${width}" stroke-linejoin="round"/>
     </svg>`);
  const path = el.lastElementChild.querySelector("path");

  // Zufälliger Versatz zwischen -jitter und +jitter
  const zufall = () => (Math.random() * 2 - 1) * jitter;

  // Eine Linie von (x1,y1) nach (x2,y2), in viele kleine wackelige Punkte zerlegt
  const linie = (x1, y1, x2, y2) => {
    const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / step));
    return Array.from({ length: n }, (_, k) =>
      `${x1 + (x2 - x1) * k / n + zufall()},${y1 + (y2 - y1) * k / n + zufall()}`);
  };

  // Den Pfad berechnen und ins SVG schreiben
  function zeichne() {
    const w = el.clientWidth, h = el.clientHeight, p = inset;
    let d;

    if (s.linie) {
      // Unterstreichung: pro Textzeile eine wackelige Linie
      const range = document.createRange();
      range.setStart(el, 0);
      range.setEnd(el, el.childNodes.length - 1);   // das SVG ist das letzte Kind und wird ausgelassen
      const b = el.getBoundingClientRect(), zeilen = {};
      for (const q of range.getClientRects()) {
        if (!q.width) continue;
        const z = zeilen[Math.round(q.bottom)] ??= { x1: q.left, x2: q.right, y: q.bottom };
        z.x1 = Math.min(z.x1, q.left);
        z.x2 = Math.max(z.x2, q.right);
      }
      d = Object.values(zeilen)
        .map(o => "M" + linie(o.x1 - b.left, o.y - b.top + gap, o.x2 - b.left, o.y - b.top + gap).join("L"))
        .join("");
    } else if (s.unten) {
      // Nur die Unterkante: eine wackelige Linie am unteren Rand des Elements
      d = "M" + linie(p, h - p, w - p, h - p).join("L");
    } else {
      // Rahmen: vier Ecken, vier wackelige Linien dazwischen
      const ecken = [[p, p], [w - p, p], [w - p, h - p], [p, h - p]];
      d = "M" + ecken.flatMap(([x1, y1], i) => linie(x1, y1, ...ecken[(i + 1) % 4])).join("L") + "Z";
    }
    path.setAttribute("d", d);
  }

  zeichne();
  new ResizeObserver(zeichne).observe(el);   // neu zeichnen, wenn sich die Größe ändert
  return zeichne;
}






// 3. ANWENDEN
// Welche Elemente bekommen welchen Stil?
document.querySelectorAll("button.menu").forEach(el => krickel(el, "menu"));
document.querySelectorAll("button:not(.menu, .klein)").forEach(el => krickel(el, "gross"));
document.querySelectorAll("button.klein:not(.weiss)").forEach(el => krickel(el, "klein"));
document.querySelectorAll("button.weiss").forEach(el => krickel(el, "zettel"));
document.querySelectorAll("h1").forEach(el => krickel(el, "gross", { linie: true }));
document.querySelectorAll("h2").forEach(el => krickel(el, "klein", { linie: true }));
document.querySelectorAll(".geschlecht").forEach(el => krickel(el, "gross"));
document.querySelectorAll(".feld, .info-zeile").forEach(el => krickel(el, "klein", { unten: true }));