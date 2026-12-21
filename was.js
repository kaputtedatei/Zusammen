// was.js – Screen "Was?": Aktivitäten als Magnete in die Lücke ziehen
 
const feld = document.querySelector("#was .inhalt");
const zufallsWert = (min, max) => min + Math.random() * (max - min);
const mischen = arr => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
 
let imSatz = null;   // der Magnet, der gerade in der Lücke liegt (oder null)
let ebene = 10;      // zählt hoch, damit der zuletzt berührte Magnet oben liegt





 
// 1. BAUSTEINE AUS DER HTML-DATEI HOLEN
// Satz, Lücke und Magnete stehen in index.html. Hier werden sie nur gefunden und lebendig gemacht.
const satz = feld.querySelector(".satz");
const luecke = feld.querySelector(".luecke");
const magnete = [...feld.querySelectorAll(".magnet")];
 
// Das Wort "zusammen" bekommt eine wackelige Unterstreichung
krickel(feld.querySelector(".zusammen"), "klein", { linie: true });
krickel(luecke, "gross");
 
// Jeder Magnet bekommt einen wackeligen Rand (in der Farbe aus dem CSS) und lässt sich ziehen
magnete.forEach(m => {
  krickel(m, "zettel");
  macheZiehbar(m);
});






// 2. VERSTREUEN
// Sucht für einen Magneten einen Platz mit möglichst viel Abstand zu den anderen
function zufallsplatz(m, andere) {
  const W = feld.clientWidth, H = feld.clientHeight;
  const oben = satz.offsetTop + satz.offsetHeight + 12;   // unterhalb des Satzes
  const w = m.offsetWidth, h = m.offsetHeight;
  let beste = null, besterAbstand = -1;
  for (let k = 0; k < 40; k++) {
    const cx = w / 2 + Math.random() * Math.max(0, W - w);
    const cy = oben + h / 2 + Math.random() * Math.max(0, H - oben - h);
    const abstand = andere.length
      ? Math.min(...andere.map(p => Math.hypot(p[0] - cx, p[1] - cy)))
      : Infinity;
    if (abstand > besterAbstand) { besterAbstand = abstand; beste = [cx, cy]; }
  }
  return beste;
}
 
// Setzt einen Magneten mit Mittelpunkt (cx, cy) und neuer Schräglage
function setze(m, cx, cy) {
  m.classList.add("gleitet", "bewegt");   // gleitet an den neuen Platz, solange "bewegt" gilt
  clearTimeout(m.bewegtTimer);            // läuft schon ein Timer, wird er neu gestartet
  m.bewegtTimer = setTimeout(() => m.classList.remove("bewegt"), 600);  m.style.left = cx - m.offsetWidth / 2 + "px";
  m.style.top = cy - m.offsetHeight / 2 + "px";
  m.style.setProperty("--rot", zufallsWert(-12, 12) + "deg");
}
 
// Wirft alle Magnete neu durcheinander (außer dem in der Lücke)
function verstreue() {
  const gesetzt = [];
  mischen(magnete.filter(m => m !== imSatz)).forEach(m => {
    const p = zufallsplatz(m, gesetzt);
    gesetzt.push(p);
    setze(m, p[0], p[1]);
  });
}
 
// Der Screen ist am Anfang versteckt und hat noch keine Größe.
// Sobald er zum ersten Mal sichtbar wird, verstreuen wir die Magnete.
let platziert = false;
new ResizeObserver(() => {
  if (!platziert && feld.clientWidth > 0) { platziert = true; verstreue(); }
}).observe(feld);






// 3. LÜCKE
function nahBeiLuecke(m) {
  const a = m.getBoundingClientRect(), l = luecke.getBoundingClientRect();
  const cx = a.left + a.width / 2, cy = a.top + a.height / 2;
  const toleranz = 24;   // etwas großzügig, damit man nicht zielen muss
  return cx > l.left - toleranz && cx < l.right + toleranz &&
         cy > l.top - toleranz && cy < l.bottom + toleranz;
}
 
// Magnet rastet in die Lücke ein
function rastein(m) {
  if (imSatz && imSatz !== m) rauswerfen(imSatz);   // es passt nur einer hinein
  imSatz = m;
  m.classList.add("drin");
  luecke.classList.add("voll");
  const f = feld.getBoundingClientRect(), l = luecke.getBoundingClientRect();
  m.classList.add("gleitet");
  m.style.left = l.left - f.left + l.width / 2 - m.offsetWidth / 2 + "px";
  m.style.top = l.top - f.top + l.height / 2 - m.offsetHeight / 2 + "px";
}
 
// Magnet fliegt aus der Lücke an einen zufälligen Platz
function rauswerfen(m) {
  loeseAusLuecke(m);
  const p = zufallsplatz(m, []);
  setze(m, p[0], p[1]);
}
 
// Nur die Markierungen entfernen, ohne den Magneten zu bewegen
function loeseAusLuecke(m) {
  m.classList.remove("drin");
  if (imSatz === m) { imSatz = null; luecke.classList.remove("voll"); }
}
 
// Wird im nächsten Schritt gebraucht: Was wurde gewählt?
function gewaehlteAktivitaet() {
  return imSatz ? { text: imSatz.textContent, rubrik: imSatz.dataset.rubrik } : null;
}






// 4. ZIEHEN
function macheZiehbar(m) {
  let versatzX = 0, versatzY = 0, startX = 0, startY = 0, bewegt = false, warDrin = false;
 
  m.addEventListener("pointerdown", e => {
    m.setPointerCapture(e.pointerId);   // alle weiteren Bewegungen gehen an diesen Magneten
    const r = m.getBoundingClientRect();
    versatzX = e.clientX - r.left;      // wo genau du den Magneten gegriffen hast
    versatzY = e.clientY - r.top;
    startX = e.clientX;
    startY = e.clientY;
    bewegt = false;
    warDrin = (m === imSatz);
    loeseAusLuecke(m);
    m.classList.remove("gleitet");      // beim Ziehen darf nichts nachhinken
    m.classList.add("gehalten");
    m.style.zIndex = ++ebene;
  });
 
  m.addEventListener("pointermove", e => {
    if (!m.hasPointerCapture(e.pointerId)) return;
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) bewegt = true;
    const f = feld.getBoundingClientRect();
    m.style.left = e.clientX - f.left - versatzX + "px";
    m.style.top = e.clientY - f.top - versatzY + "px";
  });
 
  m.addEventListener("pointerup", () => {
    m.classList.remove("gehalten");
    if (!bewegt) {
      // Antippen: einrasten, oder wieder rauswerfen, wenn er schon drin war
      if (warDrin) rauswerfen(m); else rastein(m);
    } else if (nahBeiLuecke(m)) {
      rastein(m);
    }
    // sonst bleibt er einfach dort liegen, wo du ihn losgelassen hast
  });
 
  m.addEventListener("pointercancel", () => m.classList.remove("gehalten"));
}






// 5. SCHÜTTELN (aus pins.js übernommen)
let prev = null, treffer = [], letztes = 0, aktiv = false;
 
function beiBewegung(e) {
  if (document.body.dataset.screen !== "was") return;   // nur auf diesem Screen
  const a = e.accelerationIncludingGravity;
  if (!a) return;
  const jetzt = [a.x || 0, a.y || 0, a.z || 0];
  if (prev) {
    const delta = Math.hypot(jetzt[0] - prev[0], jetzt[1] - prev[1], jetzt[2] - prev[2]);
    const t = Date.now();
    if (delta > 4) treffer.push(t); // bestimmt wie stark geschüttelt werden muss
    treffer = treffer.filter(t0 => t - t0 < 1000);
    if (treffer.length >= 4 && t - letztes > 1000) {
      letztes = t;
      treffer = [];
      verstreue();
    }
  }
  prev = jetzt;
}
 
function schuettelnAn() {
  if (aktiv) return;
  aktiv = true;
  window.addEventListener("devicemotion", beiBewegung);
}
 
// iPhones fragen nach einer Erlaubnis, und zwar erst nach einem Tipp
if (typeof DeviceMotionEvent !== "undefined" &&
    typeof DeviceMotionEvent.requestPermission === "function") {
  document.addEventListener("click", () => {
    DeviceMotionEvent.requestPermission()
      .then(s => { if (s === "granted") schuettelnAn(); })
      .catch(() => {});
  }, { once: true });
} else {
  schuettelnAn();
}
 
// Test am PC: Doppelklick auf eine freie Stelle im Feld
feld.addEventListener("dblclick", e => { if (e.target === feld) verstreue(); });
 