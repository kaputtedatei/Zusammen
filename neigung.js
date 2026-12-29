// neigung.js – liefert die Neigung des Handys als zwei einfache Werte, die alle Screens nutzen können
//
//   Neigung.x       -1 (nach links gekippt) bis +1 (nach rechts gekippt)
//   Neigung.y       -1 (mehr in die Waagerechte, oben vom Körper weg) bis +1 (mehr in die Senkrechte, oben zum Körper hin)
//   Neigung.aktiv   true, sobald Messwerte ankommen
//   Neigung.kalibriere()   setzt die aktuelle Haltung als Nullpunkt (rufen die Screens beim Öffnen auf)
//
// Am Rechner ohne Sensor: Shift gedrückt halten und die Maus bewegen simuliert das Kippen.
// Am Handy muss die Seite über HTTPS oder localhost laufen, sonst liefert der Browser keine Sensorwerte.

(() => {
  const BEREICH = 10;          // Grad Neigung für den vollen Ausschlag (Wert 1)
  const TOTZONE = 4;           // Grad rund um die Ruhelage, in denen sich nichts tut
  const GLAETTUNG = 0.25;      // 1 = ungefiltert, kleiner = ruhiger, aber träger
  const ANZEIGE = true;        // true: kleine Zahlen oben links zum Testen. Zum Schluss auf false setzen.

  let beta = 0, gamma = 0;               // aktuelle Messwerte in Grad
  let nullBeta = null, nullGamma = null; // Nullpunkt

  const N = window.Neigung = {
    x: 0, y: 0, aktiv: false, quelle: "keine",
    kalibriere() { nullBeta = beta; nullGamma = gamma; if (!N.aktiv) { nullBeta = null; nullGamma = null; } }
  };

  // Ruhelage und Totzone herausrechnen, auf -1 bis +1 bringen
  const stufe = grad => {
    const a = Math.abs(grad);
    if (a < TOTZONE) return 0;
    return Math.sign(grad) * Math.min(1, (a - TOTZONE) / (BEREICH - TOTZONE));
  };
  const glatt = (alt, neu) => alt + (neu - alt) * GLAETTUNG;


  // 1. SENSOR (Handy)
  window.addEventListener("deviceorientation", e => {
    if (e.beta === null || e.gamma === null) return;   // Rechner ohne Sensor schicken leere Werte
    N.aktiv = true;
    N.quelle = "sensor";
    beta = e.beta;
    gamma = e.gamma;
    if (nullBeta === null) { nullBeta = beta; nullGamma = gamma; }   // erster Wert = Nullpunkt
    N.x = glatt(N.x, stufe(gamma - nullGamma));   // rechts herunter = positiv
    N.y = glatt(N.y, stufe(beta - nullBeta));     // oben zum Körper hin (mehr senkrecht) = positiv
    anzeigen();
  });

  // iPhones fragen erst nach einer Erlaubnis, und zwar nach einem Tipp
  let angefragt = false;
  document.addEventListener("click", () => {
    if (angefragt) return;
    angefragt = true;
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === "function") D.requestPermission().catch(() => {});
  });


  // 2. MAUS (nur zum Testen am Rechner): Shift halten und die Maus bewegen
  window.addEventListener("pointermove", e => {
    if (N.quelle === "sensor" || e.pointerType !== "mouse") return;
    if (e.shiftKey) {
      N.aktiv = true;
      N.quelle = "maus";
      N.x = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
      N.y = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));
      anzeigen();
    }
  });
  window.addEventListener("keyup", e => {
    if (e.key === "Shift" && N.quelle === "maus") { N.x = 0; N.y = 0; anzeigen(); }
  });


  /* // 3. ANZEIGE ZUM TESTEN
  let feld = null;
  function anzeigen() {
    if (!ANZEIGE) return;
    if (!feld) {
      feld = document.createElement("div");
      feld.style.cssText = "position:fixed;left:0;top:0;z-index:9999;padding:4px 6px;font:11px monospace;" +
                           "background:rgba(0,0,0,.65);color:#fff;pointer-events:none;";
      document.body.appendChild(feld);
    }
    feld.textContent = `β ${beta.toFixed(0)}° γ ${gamma.toFixed(0)}° | x ${N.x.toFixed(2)} y ${N.y.toFixed(2)} | ${N.quelle}`;
  }
  if (ANZEIGE) {
    // Kommt nach drei Sekunden noch nichts an, sagt die Anzeige das
    setTimeout(() => {
      if (!N.aktiv) { anzeigen(); feld.textContent = "keine Sensorwerte (HTTPS? Erlaubnis?)"; }
    }, 3000);
  } */
})();