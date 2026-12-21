// app.js – wechselt zwischen den Screens (ersetzt navigation.js)

// Alle <section class="screen"> aus der HTML-Datei einsammeln
const screens = document.querySelectorAll(".screen");

// Zeigt genau einen Screen und versteckt die anderen
function zeige(name) {
  screens.forEach(screen => {
    // classList.toggle(klasse, bedingung): Klasse "aktiv" nur setzen, wenn die Bedingung stimmt
    screen.classList.toggle("aktiv", screen.id === name);
  });
  // Merkt sich den aktuellen Screen am <body>, damit CSS darauf reagieren kann
  document.body.dataset.screen = name;
  // Meldet allen Dateien: "Dieser Screen ist jetzt sichtbar." (wann.js hört darauf)
  document.dispatchEvent(new CustomEvent("screen", { detail: name }));
}

// Ein einziger Klick-Hörer für die ganze Seite.
// Jeder Button mit data-ziel="irgendwas" schaltet zu diesem Screen.
document.addEventListener("click", event => {
  const knopf = event.target.closest("[data-ziel]");
  if (knopf) zeige(knopf.dataset.ziel);
});

// Beim Laden beginnen wir auf dem Start-Screen
zeige("start");