
// ORTE: AUF- UND ZUKLAPPEN

document.querySelectorAll(".ort-eintrag").forEach(eintrag => {

  const beschreibung = eintrag.nextElementSibling;
  const zellen = eintrag.querySelectorAll(".ort-zelle");

  zellen.forEach(zelle => {

    zelle.addEventListener("click", () => {

      const warOffen = !beschreibung.hidden;

      // Alle anderen Orte schließen
      document.querySelectorAll(".ort-beschreibung").forEach(el => {
        el.hidden = true;
      });

      document.querySelectorAll(".ort-eintrag").forEach(el => {
        el.classList.remove("ort-offen");
      });

      // Diesen Ort öffnen oder schließen
      if (!warOffen) {
        beschreibung.hidden = false;
        eintrag.classList.add("ort-offen");
      }

    });

  });

});
