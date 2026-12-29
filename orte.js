// orte.js – Screen "Orte der Begegnung": Liste mit Verlaufszeilen und ein Infofeld mit Ziehgriff
// Braucht in index.html VOR dieser Datei: krickel.js und orte-daten.js

(() => {
  const screen = document.querySelector("#orte");
  const feld = screen.querySelector(".orte-feld");
  const liste = screen.querySelector(".orte-liste");
  const info = screen.querySelector(".orte-info");
  const griff = screen.querySelector(".orte-griff");
  const inhalt = screen.querySelector(".orte-inhalt");
  const imInfo = auswahl => info.querySelector(auswahl);

  // Name und Form jeder Rubrik (die Farben stehen als --musik, --kunst ... im CSS)
  const RUB = {
    musik:    { name: "Musik",    form: "pfad" },
    kunst:    { name: "Kunst",    form: "multieck" },
    sport:    { name: "Sport",    form: "viereck" },
    chillen:  { name: "Chillen",  form: "kreis" },
    arbeiten: { name: "Arbeiten", form: "dreieck" }
  };

  // So hoch ist das Infofeld, als Anteil der Feldhöhe
  const STANDARD = 0.5;      // beim Öffnen
  const MAXIMUM = 0.85;      // höher lässt es sich nicht ziehen
  const SCHLIESSEN = 0.12;   // zieht man es kleiner, schließt es sich

  let gewaehlt = null;       // Nummer des geöffneten Orts (oder null)
  let zeilen = [];



  // 2. DIE LISTE aus der Datenbank aufbauen
  zeilen = ORTE.map((ort, i) => {
    const z = document.createElement("div");
    z.className = "ort-zeile";
    z.innerHTML = '<span class="ort-text"><span class="ort-name"></span><span class="ort-lage"></span></span>' +
                  '<span class="ort-formen"></span>';
    z.querySelector(".ort-name").textContent = ort.name;
    z.querySelector(".ort-lage").textContent = ort.lage;
    ort.rubriken.forEach(r => {
      const img = new Image();
      img.src = `bilder/${RUB[r].form}.svg`;
      img.alt = "";
      z.querySelector(".ort-formen").appendChild(img);
    });
    // Ein Tipp öffnet den Ort. Ein zweiter Tipp auf dieselbe Zeile schließt ihn wieder.
    z.addEventListener("click", () => (gewaehlt === i ? schliesse() : oeffne(i)));
    liste.appendChild(z);
    krickel(z, "tabelle", { unten: true });   // gekrickelte Linie unter der Zeile
    return z;
  });



  // Gekrickelte Linie oben am Infofeld
  krickel(screen.querySelector(".orte-linie"), "tabelle", { unten: true });


  // 3. INFOFELD ÖFFNEN UND SCHLIESSEN
  function setzeHoehe(px) {
    const max = feld.clientHeight * MAXIMUM;
    info.style.height = Math.max(0, Math.min(px, max)) + "px";
  }

  // Scrollt die Liste so, dass die geöffnete Zeile sichtbar bleibt, wenn das Infofeld Platz wegnimmt
  function sichtbarMachen(zeile) {
    setTimeout(() => {
      const oben = zeile.offsetTop, unten = oben + zeile.offsetHeight;
      if (unten > liste.scrollTop + liste.clientHeight) {
        liste.scrollTo({ top: unten - liste.clientHeight, behavior: "smooth" });
      } else if (oben < liste.scrollTop) {
        liste.scrollTo({ top: oben, behavior: "smooth" });
      }
    }, 480);   // nach dem Aufklappen
  }

  function oeffne(i) {
    const ort = ORTE[i];
    zeilen.forEach((z, n) => z.classList.toggle("gewaehlt", n === i));
    gewaehlt = i;

    // Das Infofeld bekommt den Verlauf der Zeile, nur von oben nach unten
    imInfo(".ort-titel").textContent = ort.name;
    imInfo(".ort-untertitel").textContent = ort.lage;
    imInfo(".ort-beschreibung").textContent = ort.beschreibung;
    imInfo(".ort-oeffnung").textContent = ort.oeffnung;
    inhalt.scrollTop = 0;

    // Die Rubriken als weiße Zettel (jedes Mal neu, damit der Rand zum Text passt)
    const chips = imInfo(".ort-chips");
    chips.innerHTML = "";
    ort.rubriken.forEach(r => {
      const c = document.createElement("span");
      c.className = "ort-chip";
      c.dataset.rubrik = r;                  // die Farbe kommt aus dem CSS
      c.textContent = RUB[r].name;
      chips.appendChild(c);
      krickel(c, "zettel");
    });

    // War das Infofeld schon offen, bleibt die Höhe, die du eingestellt hast
    if (info.offsetHeight < 10) setzeHoehe(feld.clientHeight * STANDARD);
    info.classList.add("offen");
    sichtbarMachen(zeilen[i]);
  }

  function schliesse() {
    setzeHoehe(0);
    info.classList.remove("offen");
    zeilen.forEach(z => z.classList.remove("gewaehlt"));
    gewaehlt = null;
  }


  // 4. ZIEHGRIFF: die Oberkante des Infofelds folgt dem Finger
  let versatz = 0;

  griff.addEventListener("pointerdown", e => {
    griff.setPointerCapture(e.pointerId);
    versatz = e.clientY - info.getBoundingClientRect().top;   // wo genau du den Griff gefasst hast
    info.classList.add("zieht");
  });

  griff.addEventListener("pointermove", e => {
    if (!griff.hasPointerCapture(e.pointerId)) return;
    setzeHoehe(feld.getBoundingClientRect().bottom - (e.clientY - versatz));
  });

  const loslassen = () => {
    info.classList.remove("zieht");
    if (info.offsetHeight < feld.clientHeight * SCHLIESSEN) schliesse();   // ganz nach unten gezogen
    else if (gewaehlt !== null) sichtbarMachen(zeilen[gewaehlt]);
  };
  griff.addEventListener("pointerup", loslassen);
  griff.addEventListener("pointercancel", loslassen);

  // Dreht man das Handy, passt sich die Höhe an
  window.addEventListener("resize", () => { if (info.offsetHeight) setzeHoehe(info.offsetHeight); });
})();



/* // orte.js – Screen "Orte der Begegnung": Liste und ein Infofeld mit Ziehgriff.
// Das Handy zu kippen scrollt die Liste.
// Braucht in index.html VOR dieser Datei: krickel.js, orte-daten.js und neigung.js

(() => {
  const screen = document.querySelector("#orte");
  const feld = screen.querySelector(".orte-feld");
  const liste = screen.querySelector(".orte-liste");
  const info = screen.querySelector(".orte-info");
  const griff = screen.querySelector(".orte-griff");
  const inhalt = screen.querySelector(".orte-inhalt");
  const imInfo = auswahl => info.querySelector(auswahl);

  // Name und Form jeder Rubrik (die Farben stehen als --musik, --kunst ... im CSS)
  const RUB = {
    musik:    { name: "Musik",    form: "pfad" },
    kunst:    { name: "Kunst",    form: "multieck" },
    sport:    { name: "Sport",    form: "viereck" },
    chillen:  { name: "Chillen",  form: "kreis" },
    arbeiten: { name: "Arbeiten", form: "dreieck" }
  };

  // So hoch ist das Infofeld, als Anteil der Feldhöhe
  const STANDARD = 0.5;      // beim Öffnen
  const MAXIMUM = 0.85;      // höher lässt es sich nicht ziehen
  const SCHLIESSEN = 0.12;   // zieht man es kleiner, schließt es sich

  let gewaehlt = null;       // Nummer des geöffneten Orts (oder null)
  let zeilen = [];


  // 1. DIE LISTE aus der Datenbank aufbauen
  zeilen = ORTE.map((ort, i) => {
    const z = document.createElement("div");
    z.className = "ort-zeile";
    z.innerHTML = '<span class="ort-text"><span class="ort-name"></span></span>' +
                  '<span class="ort-formen"></span>';
    z.querySelector(".ort-name").textContent = ort.name;
    ort.rubriken.forEach(r => {
      const img = new Image();
      img.src = `bilder/${RUB[r].form}.svg`;
      img.alt = "";
      z.querySelector(".ort-formen").appendChild(img);
    });
    // Ein Tipp öffnet den Ort. Ein zweiter Tipp auf dieselbe Zeile schließt ihn wieder.
    z.addEventListener("click", () => (gewaehlt === i ? schliesse() : oeffne(i)));
    liste.appendChild(z);
    krickel(z, "tabelle", { unten: true });   // gekrickelte Linie unter der Zeile
    return z;
  });

  // Gekrickelte Linie oben am Infofeld
  krickel(screen.querySelector(".orte-linie"), "tabelle", { unten: true });


  // 2. INFOFELD ÖFFNEN UND SCHLIESSEN
  function setzeHoehe(px) {
    const max = feld.clientHeight * MAXIMUM;
    info.style.height = Math.max(0, Math.min(px, max)) + "px";
  }

  // Scrollt die Liste so, dass die geöffnete Zeile sichtbar bleibt, wenn das Infofeld Platz wegnimmt
  function sichtbarMachen(zeile) {
    setTimeout(() => {
      const oben = zeile.offsetTop, unten = oben + zeile.offsetHeight;
      if (unten > liste.scrollTop + liste.clientHeight) {
        liste.scrollTo({ top: unten - liste.clientHeight, behavior: "smooth" });
      } else if (oben < liste.scrollTop) {
        liste.scrollTo({ top: oben, behavior: "smooth" });
      }
    }, 480);   // nach dem Aufklappen
  }

  function oeffne(i) {
    const ort = ORTE[i];
    zeilen.forEach((z, n) => z.classList.toggle("gewaehlt", n === i));
    gewaehlt = i;

    imInfo(".ort-titel").textContent = ort.name;
    imInfo(".ort-untertitel").textContent = ort.lage;
    imInfo(".ort-beschreibung").textContent = ort.beschreibung;
    imInfo(".ort-oeffnung").textContent = ort.oeffnung;
    inhalt.scrollTop = 0;

    // Die Rubriken als Zettel (jedes Mal neu, damit der Rand zum Text passt)
    const chips = imInfo(".ort-chips");
    chips.innerHTML = "";
    ort.rubriken.forEach(r => {
      const c = document.createElement("span");
      c.className = "ort-chip";
      c.dataset.rubrik = r;                  // die Farbe kommt aus dem CSS
      c.textContent = RUB[r].name;
      chips.appendChild(c);
      krickel(c, "zettel");
    });

    // War das Infofeld schon offen, bleibt die Höhe, die du eingestellt hast
    if (info.offsetHeight < 10) setzeHoehe(feld.clientHeight * STANDARD);
    info.classList.add("offen");
    sichtbarMachen(zeilen[i]);
  }

  function schliesse() {
    setzeHoehe(0);
    info.classList.remove("offen");
    zeilen.forEach(z => z.classList.remove("gewaehlt"));
    gewaehlt = null;
  }


  // 3. ZIEHGRIFF: die Oberkante des Infofelds folgt dem Finger
  let versatz = 0;

  griff.addEventListener("pointerdown", e => {
    griff.setPointerCapture(e.pointerId);
    versatz = e.clientY - info.getBoundingClientRect().top;   // wo genau du den Griff gefasst hast
    info.classList.add("zieht");
  });

  griff.addEventListener("pointermove", e => {
    if (!griff.hasPointerCapture(e.pointerId)) return;
    setzeHoehe(feld.getBoundingClientRect().bottom - (e.clientY - versatz));
  });

  const loslassen = () => {
    info.classList.remove("zieht");
    if (info.offsetHeight < feld.clientHeight * SCHLIESSEN) schliesse();   // ganz nach unten gezogen
    else if (gewaehlt !== null) sichtbarMachen(zeilen[gewaehlt]);
  };
  griff.addEventListener("pointerup", loslassen);
  griff.addEventListener("pointercancel", loslassen);

  // Dreht man das Handy, passt sich die Höhe an
  window.addEventListener("resize", () => { if (info.offsetHeight) setzeHoehe(info.offsetHeight); });


  // 4. NEIGUNG: Handy kippen scrollt die Liste
  //    Mehr in die Senkrechte kippen (oben zu dir hin) scrollt nach unten,
  //    mehr in die Waagerechte kippen (oben von dir weg) scrollt nach oben.
  //    Normales Scrollen mit dem Finger geht weiterhin.
  const MAX_TEMPO = 900;        // Pixel pro Sekunde bei vollem Ausschlag
  let imBild = false;           // ist dieser Screen gerade sichtbar?
  let frame = null;
  let zuletzt = 0;
  let akku = 0;                 // Scrollposition mit Nachkommastellen (der Browser rundet scrollTop)

  function kippSchritt(jetzt) {
    if (!imBild) return;
    const dt = Math.min((jetzt - zuletzt) / 1000, 0.05);
    zuletzt = jetzt;

    // Hat der Finger inzwischen selbst gescrollt, nehmen wir dessen Position
    if (Math.abs(liste.scrollTop - akku) > 1.5) akku = liste.scrollTop;

    if (Neigung.aktiv && Neigung.y !== 0) {
      // Quadratisch: leichte Neigung scrollt langsam, starke schnell
      akku += Neigung.y * Math.abs(Neigung.y) * MAX_TEMPO * dt;
      akku = Math.max(0, Math.min(akku, liste.scrollHeight - liste.clientHeight));
      liste.scrollTop = akku;
    }
    frame = requestAnimationFrame(kippSchritt);
  }

  document.addEventListener("screen", e => {
    imBild = e.detail === "orte";
    if (!imBild) return;
    Neigung.kalibriere();                 // deine aktuelle Haltung ist die Ruhelage
    akku = liste.scrollTop;
    zuletzt = performance.now();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(kippSchritt);
  });
})();

*/


