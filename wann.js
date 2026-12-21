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
  }
 
  // Sobald dieser Screen gezeigt wird, holen wir die Aktivität aus dem Screen "Was?".
  // gewaehlteAktivitaet() steht in was.js und liefert z. B. { text: "Yoga", rubrik: "sport" }.
  document.addEventListener("screen", e => {
    if (e.detail !== "wann") return;
    const a = gewaehlteAktivitaet();
    zettelIn(slotWas, a ? a.text : "", a ? a.rubrik : "", "");
  });
 
 
  // 2. ZEIT WÄHLEN
  function waehleZeit(zeit) {
    if (gewaehlteZeit) gewaehlteZeit.classList.remove("gewaehlt");
    gewaehlteZeit = zeit;
    if (zeit) zeit.classList.add("gewaehlt");
    zettelIn(slotWann, zeit ? zeit.textContent.trim() : "", "", "zeit-oben");
  }
 
 
  // 3. ZIEHEN
  zeiten.forEach(zeit => {
    krickel(zeit, "klein");   // handgezeichneter Rand in der Textfarbe (Pink)
    let startX = 0, startY = 0, bewegt = false;
 
    zeit.addEventListener("pointerdown", e => {
      zeit.setPointerCapture(e.pointerId);   // alle weiteren Bewegungen gehen an dieses Wort
      startX = e.clientX;
      startY = e.clientY;
      bewegt = false;
      zeit.classList.add("gehalten");
    });
 
    zeit.addEventListener("pointermove", e => {
      if (!zeit.hasPointerCapture(e.pointerId)) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.hypot(dx, dy) > 6) bewegt = true;
      zeit.style.setProperty("--dx", dx + "px");   // das CSS verschiebt das Wort entsprechend
      zeit.style.setProperty("--dy", dy + "px");
    });
 
    zeit.addEventListener("pointerup", e => {
      zeit.classList.remove("gehalten");
      zeit.style.setProperty("--dx", "0px");   // zurück an den Platz (das CSS federt es zurück)
      zeit.style.setProperty("--dy", "0px");
 
      if (zeit === gewaehlteZeit) {
        if (!bewegt) waehleZeit(null);         // Antippen des gewählten Worts = Auswahl aufheben
        return;
      }
      // Gewählt wird bei einem Antippen oder wenn du es bis zum Satz oben gezogen hast
      const satz = satzOben.getBoundingClientRect();
      const imSatz = e.clientY < satz.bottom + 40;
      if (!bewegt || imSatz) waehleZeit(zeit);
    });
 
    zeit.addEventListener("pointercancel", () => {
      zeit.classList.remove("gehalten");
      zeit.style.setProperty("--dx", "0px");
      zeit.style.setProperty("--dy", "0px");
    });
  });
})();
 