// erstellt die Formen im Intro-Screen und animiert sie zu den Rändern



const formen = ["dreieck", "kreis", "multieck", "pfad", "viereck"];
const rand = (min, max) => min + Math.random() * (max - min);

// Intro-Layout: x/y = Mittelpunkt in % der Fenstergröße, size = Breite in vw, rot = Grad
const intro = {
  pfad:     { x: 28, y: 20, size: 42, rot: 0,   z: 2 },  // pink, oben links
  kreis:    { x: 51, y: 25, size: 42, rot: 0,   z: 1 },  // gelb, oben Mitte
  viereck:  { x: 49, y: 40, size: 70, rot: 0, z: 2 },  // mint, mittig, gekippt
  multieck: { x: 42, y: 60, size: 52, rot: 0,   z: 1 },  // blau, unten links
  dreieck:  { x: 70, y: 70, size: 44, rot: 0,   z: 2 }   // orange, unten rechts
};



const DAUER_INTRO = 1700;  // ms, die der Intro-Screen sichtbar bleibt
const DAUER_ANIM  = 1200;  // ms, die das Gleiten dauert




// Zufälliger Startpunkt, damit nicht immer dieselbe Form an derselben Kante landet
const start = Math.floor(Math.random() * 5);
// Die blaue Form (multieck) soll nie oben liegen, sonst verschwindet sie hinter der blauen Überschrift.
// kanten[i] ist die Kante der i-ten Form aus der Liste "formen".
const kanten = formen.map((_, i) => (start + i) % 5);
const blau = formen.indexOf("multieck");
if (![2, 4].includes(kanten[blau])) {
  // Liegt sie oben oder seitlich oben, tauscht sie die Kante mit einer Form, die unten liegt (2 oder 4)
  const untere = kanten.map((k, j) => [2, 4].includes(k) ? j : -1).filter(j => j >= 0);
  const tausch = untere[Math.floor(Math.random() * untere.length)];
  [kanten[blau], kanten[tausch]] = [kanten[tausch], kanten[blau]];
}


const W = window.innerWidth, H = window.innerHeight;
// Alle Formen haben denselben Strich. Damit er überall gleich dick wirkt, bekommen alle Formen
// denselben Vergrößerungsfaktor (ausgehend von den Größen im Intro-Layout), statt je eine Zufallsbreite.
const GROESSE = 300;   // durchschnittliche Breite einer Form in Pixeln. Größer heißt alle Formen größer.
const mittelIntro = formen.reduce((summe, name) => summe + intro[name].size / 100 * W, 0) / formen.length;
const faktor = GROESSE * rand(0.85, 1.15) / mittelIntro;   // dieser eine Faktor gilt für alle Formen

const geladen = formen.map(async (name, i) => {
  const url = `bilder/${name}.svg`;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    const parsed = new DOMParser().parseFromString(text, "image/svg+xml");
    if (parsed.querySelector("parsererror")) throw new Error("Ungültiges SVG");

    const img = document.importNode(parsed.documentElement, true);
    const paths = [...img.querySelectorAll("path")];
    img.classList.add("form");
    img.setAttribute("aria-hidden", "true");

    const ratio = img.viewBox.baseVal.height / img.viewBox.baseVal.width;

    // Zielposition (deine bisherige Logik)
    const w = intro[name].size / 100 * W * faktor;   // jede Form hat ihre eigene Größe, aber alle denselben Faktor
    const h = w * ratio;
    const cut = rand(0.8, 0.6);
    const edge = kanten[i];   // 0 oben, 1 rechts oben, 2 unten, 3 links oben, 4 rechts unten

    const half = H / 2;
    let x, y;
    if (edge === 0) { x = rand(0, W - w); y = -h * cut; }                                  // oben
    if (edge === 1) { x = W - w * (1 - cut); y = rand(0, Math.max(0, half - h)); }         // rechts, obere Hälfte
    if (edge === 2) { x = rand(0, W - w); y = H - h * (1 - cut); }                         // unten
    if (edge === 3) { x = -w * cut; y = rand(0, Math.max(0, half - h)); }                  // links, obere Hälfte
    if (edge === 4) { x = W - w * (1 - cut); y = rand(half, Math.max(half, H - h)); }      // rechts, untere Hälfte
    const ziel = { x, y, w, h, rot: rand(0, 360) };

    // Startposition aus dem Intro-Layout
    const s = intro[name];
    const sw = s.size / 100 * W;
    const sh = sw * ratio;

    img.style.cssText = `
      position: fixed;
      left: ${s.x / 100 * W - sw / 2}px;
      top: ${s.y / 100 * H - sh / 2}px;
      width: ${sw}px;
      height: ${sh}px;
      transform: rotate(${s.rot}deg);
      pointer-events: none;
      z-index: ${s.z};
    `;
    document.body.appendChild(img);
    paths.forEach(path => {
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = `${length}`;
      path.getBoundingClientRect();
    });
    return { img, ziel, paths };
  } catch (error) {
    console.error("Nicht geladen:", url, error);
    return null;
  }
});

Promise.all(geladen).then(items => {
  items = items.filter(Boolean);

  requestAnimationFrame(() => {
    items.forEach(({ paths }) => {
      paths.forEach(path => {
        path.style.transition = `stroke-dashoffset ${DAUER_INTRO}ms linear`;
        path.style.strokeDashoffset = "0";
      });
    });

    setTimeout(() => {
      document.body.classList.remove("intro");
      document.getElementById("intro")?.classList.add("weg");

      const ease = `${DAUER_ANIM}ms cubic-bezier(.65, 0, .35, 1)`;
      items.forEach(({ img, ziel }) => {
        img.style.transition =
          `left ${ease}, top ${ease}, width ${ease}, height ${ease}, transform ${ease}`;
        img.style.left = ziel.x + "px";
        img.style.top = ziel.y + "px";
        img.style.width = ziel.w + "px";
        img.style.height = ziel.h + "px";
        img.style.transform = `rotate(${ziel.rot}deg)`;

        // Nach der Animation wieder hinter den Inhalt
        img.addEventListener("transitionend", e => {
          if (e.propertyName === "left") img.style.zIndex = -1;
        });
      });
    }, DAUER_INTRO);
  });
});