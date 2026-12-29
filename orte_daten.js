// orte-daten.js – die "Datenbank" für den Screen "Orte der Begegnung"
// Eine Zeile pro Ort. ACHTUNG: Das sind Beispiele mit allgemeinen Texten. Bitte Angaben prüfen und ersetzen!
//   name         = Name des Orts
//   lage         = wo er liegt (steht klein unter dem Namen)
//   rubriken     = was dort möglich ist: musik, kunst, sport, chillen, arbeiten (bis zu drei, sonst wird der Verlauf zu bunt)
//   beschreibung = ein, zwei Sätze zum Ort
//   oeffnung     = wann man dort hinkann

const ORTE = [

  /* Feste */
  {
    name: "Südstraßenfestival", lage: "//Info", rubriken: ["chillen", "musik", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Kimiko", lage: "//Info", rubriken: ["musik", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "LothringAir", lage: "//Info", rubriken: ["chillen", "musik", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Kunstroute", lage: "//Info", rubriken: ["kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Stadtglühen", lage: "//Info", rubriken: ["chillen", "musik", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  
  
  
  
  
  
  
    /* Cafés */
  {
    name: "meffi's", lage: "//Info", rubriken: ["chillen", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Café Kittel", lage: "//Info", rubriken: [ "chillen", "musik", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Café Vers", lage: "//Info", rubriken: ["chillen", "musik", "kunst", "arbeiten"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Chico Mendes", lage: "//Info", rubriken: ["chillen", "musik", "arbeiten"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Katapult", lage: "//Info", rubriken: ["sport", "chillen", "musik", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Café Zuhause", lage: "//Info", rubriken: ["chillen", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  
  
  
  
  
  
  
  /* Clubs */
  {
    name: "Hotel Europa", lage: "//Info", rubriken: ["musik"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Musikbunker", lage: "//Info", rubriken: ["musik", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Südoase", lage: "//Info", rubriken: ["musik", "chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Queen's Pub", lage: "//Info", rubriken: ["musik", "chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Lessie Fair", lage: "//Info", rubriken: ["musik"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  
  
  
  
  
  
  
    /* Parks */
  {
    name: "Frankenberger Park", lage: "//Info", rubriken: ["sport", "chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Stadtpark", lage: "//Info", rubriken: ["sport", "chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Kennedypark", lage: "//Info", rubriken: ["sport", "chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Westpark", lage: "//Info", rubriken: ["sport", "chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Kurpark", lage: "//Info", rubriken: ["sport", "chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  
  
  
  
  
  
  
  /* Bibliotheken */
  {
    name: "Stadtbibliothek", lage: "//Info", rubriken: ["arbeiten", "chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Mayersche", lage: "//Info", rubriken: ["arbeiten", "chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  
  
  
  
  
  
  
  /* random */
  {
    name: "VHS Aachen", lage: "//Info", rubriken: ["sport", "chillen", "musik", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Hochschulsportzentrum", lage: "//Info", rubriken: ["sport"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },

];






ORTE.sort((a, b) =>
  a.name.localeCompare(b.name, "de", { sensitivity: "base" })
);