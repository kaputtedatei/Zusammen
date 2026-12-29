// Screen "Wann?": Zeit wählen (antippen oder nach oben in den Satz ziehen)
// braucht: krickel.js und was.js müssen in index.html VOR dieser Datei stehen.
 

// Alles steht in (() => { ... })(), einem eigenen abgeschlossenen Bereich.
// So kann kein Name mit einer anderen Datei kollidieren (wie vorhin bei "rand").
(() => {
  const screen = document.querySelector("#wann");
  const slotWas = screen.querySelector("#slot-was");
  const slotWann = screen.querySelector("#slot-wann");
  const satzOben = screen.querySelector(".satz-oben");
  const zeiten = [...screen.querySelectorAll(".zeit")];
  let gewaehlteZeit = null;   // das Wort, das gerade gewählt ist (oder null)
  let datumWert = "";
  const DATUM_PLATZHALTER = "hier Datum eingeben";

 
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

  function datumZettelIn() {
    slotWann.replaceChildren();
    const zettel = document.createElement("div");
    zettel.className = "zettel-oben zeit-oben datum-zettel";

    const editor = document.createElement("span");
    editor.className = "datum-eingabe";
    editor.setAttribute("contenteditable", "true");
    editor.setAttribute("inputmode", "numeric");
    editor.setAttribute("role", "textbox");
    editor.setAttribute("aria-label", "Datum im Format TT.MM.JJJJ");
    editor.setAttribute("aria-placeholder", DATUM_PLATZHALTER);
    editor.setAttribute("aria-multiline", "false");
    editor.setAttribute("tabindex", "0");
    editor.setAttribute("spellcheck", "false");
    const anfangsText = datumWert || DATUM_PLATZHALTER;
    editor.textContent = anfangsText;
    editor.classList.toggle("eingetragen", Boolean(datumWert));
    editor.classList.toggle("gueltig", istGueltigesDatum(datumWert));
    editor.classList.toggle("platzhalter", !datumWert);
    zettel.appendChild(editor);
    slotWann.appendChild(zettel);
    krickel(zettel, "zettel");
    const zeichneUnterstreichung = krickel(editor, "klein", { linie: true, gap: 0 });

    const unterstreichung = editor.querySelector(".krickel");
    const setzeText = (text, ziffernVorCaret = null) => {
      const textNode = document.createTextNode(text);
      editor.replaceChildren(textNode, unterstreichung);
      if (ziffernVorCaret !== null && document.activeElement === editor) {
        const caret = textOffsetFuerZiffern(text, ziffernVorCaret);
        const range = document.createRange();
        range.setStart(textNode, caret);
        range.collapse(true);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      zeichneUnterstreichung();
    };
    setzeText(anfangsText);
    requestAnimationFrame(zeichneUnterstreichung);

    editor.addEventListener("focus", () => {
      if (!datumWert) {
        editor.classList.remove("platzhalter");
        setzeText("", 0);
      }
    });

    editor.addEventListener("input", () => {
      const ziffernVorCaret = ziffernVorCaretErmitteln(editor);
      const ziffern = editor.textContent.replace(/\D/g, "").slice(0, 8);
      datumWert = formatiereDatum(ziffern);
      editor.classList.toggle("eingetragen", Boolean(ziffern.length));
      editor.classList.toggle("gueltig", istGueltigesDatum(datumWert));
      editor.classList.remove("platzhalter");
      setzeText(datumWert, ziffernVorCaret);
    });

    editor.addEventListener("keydown", e => {
      if (e.key === "Enter") e.preventDefault();
    });

    editor.addEventListener("blur", () => {
      if (!datumWert) {
        editor.classList.add("platzhalter");
        setzeText(DATUM_PLATZHALTER);
      }
    });

    zettel.addEventListener("click", () => editor.focus());
  }

  function formatiereDatum(ziffern) {
    if (ziffern.length <= 2) return ziffern;
    if (ziffern.length <= 4) return `${ziffern.slice(0, 2)}.${ziffern.slice(2)}`;
    return `${ziffern.slice(0, 2)}.${ziffern.slice(2, 4)}.${ziffern.slice(4)}`;
  }

  function istGueltigesDatum(datum) {
    const teile = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(datum);
    if (!teile) return false;
    const tag = Number(teile[1]), monat = Number(teile[2]), jahr = Number(teile[3]);
    if (jahr < 1 || monat < 1 || monat > 12) return false;
    const schaltjahr = jahr % 4 === 0 && (jahr % 100 !== 0 || jahr % 400 === 0);
    const tageImMonat = [31, schaltjahr ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return tag >= 1 && tag <= tageImMonat[monat - 1];
  }

  function ziffernVorCaretErmitteln(editor) {
    const selection = window.getSelection();
    if (!selection.rangeCount || !editor.contains(selection.anchorNode)) return null;
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.setEnd(selection.anchorNode, selection.anchorOffset);
    return range.toString().replace(/\D/g, "").length;
  }

  function textOffsetFuerZiffern(text, anzahl) {
    if (!anzahl) return 0;
    let gefunden = 0;
    for (let i = 0; i < text.length; i++) {
      if (/\d/.test(text[i]) && ++gefunden === anzahl) return i + 1;
    }
    return text.length;
  }
 
  // Sobald dieser Screen gezeigt wird, holen wir die Aktivität aus dem Screen "Was?".
  // gewaehlteAktivitaet() steht in was.js und liefert z. B. { text: "Yoga", rubrik: "sport" }.
  document.addEventListener("screen", e => {
    if (e.detail !== "wann") return;
    const a = gewaehlteAktivitaet();
    zettelIn(slotWas, a ? a.text : "", a ? a.rubrik : "", "");
  });
 
 
  // 2. UHR
  const uhr = screen.querySelector(".uhr");
  const svg = uhr.querySelector(".uhr-svg");
  const svgNS = "http://www.w3.org/2000/svg";
  const mitte = 500, radius = 456, tau = Math.PI * 2;
  const winkelProZeit = tau / zeiten.length;
  const segmente = [];
  let winkel = winkelProZeit / 2;
  let drag = false;

  function svgElement(name, attribute) {
    const element = document.createElementNS(svgNS, name);
    Object.entries(attribute).forEach(([key, value]) => element.setAttribute(key, value));
    svg.appendChild(element);
    return element;
  }

  function randRadius(w) {
    return radius + Math.sin(w * 9) * 3 + Math.sin(w * 17 + 1.2) * 1.8;
  }

  function punkt(w, r = randRadius(w)) {
    return [mitte + Math.sin(w) * r, mitte - Math.cos(w) * r];
  }

  function pfadAusPunkten(punkte, schliessen = false) {
    return punkte.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("") +
      (schliessen ? "Z" : "");
  }

  function zeichneUhr() {
    const labelRadius = radius * 2 * Math.sin(winkelProZeit / 2) / (3 * winkelProZeit / 2);
    const labelAbstand = labelRadius / (mitte * 2) * 100;

    zeiten.forEach((zeit, i) => {
      const start = i * winkelProZeit;
      const ende = (i + 1) * winkelProZeit;
      const schritte = Math.ceil(winkelProZeit / (Math.PI / 90));
      const punkte = [[mitte, mitte]];
      for (let j = 0; j <= schritte; j++) {
        punkte.push(punkt(start + winkelProZeit * j / schritte));
      }
      punkte.push([mitte, mitte]);

      const sektor = svgElement("path", {
        class: "uhr-sektor",
        d: pfadAusPunkten(punkte, true),
        "data-index": i
      });
      segmente.push(sektor);

      const labelWinkel = start + winkelProZeit / 2 - Math.PI / 2;
      zeit.style.setProperty("--x", `${50 + Math.cos(labelWinkel) * labelAbstand}%`);
      zeit.style.setProperty("--y", `${50 + Math.sin(labelWinkel) * labelAbstand}%`);
      zeit.setAttribute("aria-pressed", "false");
      if (zeit.dataset.datum) krickel(zeit, "klein", { linie: true, gap: 0 });
    });

    const randPunkte = Array.from({ length: 180 }, (_, i) => punkt(i * tau / 180));
    svgElement("path", { class: "uhr-linie", d: pfadAusPunkten(randPunkte, true) });

    for (let i = 0; i < zeiten.length; i++) {
      const w = i * winkelProZeit;
      const ende = punkt(w);
      const dx = ende[0] - mitte, dy = ende[1] - mitte;
      const laenge = Math.hypot(dx, dy);
      const nx = -dy / laenge, ny = dx / laenge;
      const linie = Array.from({ length: 13 }, (_, j) => {
        const t = j / 12;
        const wackeln = j === 0 || j === 12 ? 0 : Math.sin(j * 2.1 + i) * 2.5;
        return [mitte + dx * t + nx * wackeln, mitte + dy * t + ny * wackeln];
      });
      svgElement("path", { class: "uhr-linie", d: pfadAusPunkten(linie) });
    }

    svgElement("path", { class: "uhr-zeiger-fang", d: "" });
    svgElement("path", { class: "uhr-zeiger", d: "" });
    svgElement("circle", { class: "uhr-mitte", cx: mitte, cy: mitte, r: 9 });
    setzeZeiger(winkel);
  }

  function setzeZeiger(neuerWinkel) {
    winkel = (neuerWinkel % tau + tau) % tau;
    const ende = punkt(winkel, radius * 0.78);
    const hand = svg.querySelector(".uhr-zeiger");
    const fang = svg.querySelector(".uhr-zeiger-fang");
    const d = `M${mitte},${mitte} L${ende[0].toFixed(1)},${ende[1].toFixed(1)}`;
    hand.setAttribute("d", d);
    fang.setAttribute("d", d);
  }

  function waehle(index, neuerWinkel = (index + 0.5) * winkelProZeit) {
    const zeit = zeiten[index];
    if (!zeit) return;
    const geaendert = zeit !== gewaehlteZeit;
    gewaehlteZeit = zeit;
    setzeZeiger(neuerWinkel);
    zeiten.forEach((option, i) => {
      const ausgewaehlt = i === index;
      option.classList.toggle("gewaehlt", ausgewaehlt);
      option.setAttribute("aria-pressed", String(ausgewaehlt));
      segmente[i].classList.toggle("gewaehlt", ausgewaehlt);
    });
    if (geaendert) {
      if (navigator.vibrate) navigator.vibrate(12);
      if (zeit.dataset.datum) datumZettelIn();
      else zettelIn(slotWann, zeit.textContent.trim(), "", "zeit-oben");
    }
  }

  function winkelAusEreignis(e) {
    const punktImSvg = svg.createSVGPoint();
    punktImSvg.x = e.clientX;
    punktImSvg.y = e.clientY;
    const punktLokal = punktImSvg.matrixTransform(svg.getScreenCTM().inverse());
    return (Math.atan2(punktLokal.x - mitte, mitte - punktLokal.y) + tau) % tau;
  }

  function waehleUnterZeiger(e) {
    const w = winkelAusEreignis(e);
    waehle(Math.floor(w / winkelProZeit), w);
  }

  zeichneUhr();

  zeiten.forEach((zeit, i) => {
    zeit.addEventListener("click", () => waehle(i));
    zeit.addEventListener("keydown", e => {
      const richtung = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (richtung === undefined) return;
      e.preventDefault();
      const naechster = (i + richtung + zeiten.length) % zeiten.length;
      zeiten[naechster].focus();
      waehle(naechster);
    });
  });

  uhr.addEventListener("pointerdown", e => {
    if (!e.target.closest(".zeit") && !svg.contains(e.target)) return;
    e.preventDefault();
    drag = true;
    uhr.setPointerCapture(e.pointerId);
    waehleUnterZeiger(e);
  });

  uhr.addEventListener("pointermove", e => {
    if (drag) waehleUnterZeiger(e);
  });

  uhr.addEventListener("pointerup", () => { drag = false; });
  uhr.addEventListener("pointercancel", () => { drag = false; });
})();
 