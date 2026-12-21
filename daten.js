// daten.js – hier stehen alle Inhalte, die sich nicht ändern: Rubriken und Aktivitäten
 
// Die fünf Rubriken. Jede hat einen Schlüssel (z. B. "musik") und diese Eigenschaften:
//   name    = Anzeigename
//   kuerzel = Buchstabe für die Tags (M, K, S, C, A)
//   farbe   = Farbe der Rubrik (aus deiner Palette in pins.js)
//   form    = Dateiname der SVG-Form in bilder/ (ohne .svg)
const RUBRIKEN = {
  musik:    { name: "Musik",    kuerzel: "M", farbe: "#FFB2E8", form: "pfad" },
  kunst:    { name: "Kunst",    kuerzel: "K", farbe: "#96BAFF", form: "multieck" },
  sport:    { name: "Sport",    kuerzel: "S", farbe: "#CFFFE6", form: "viereck" },
  chillen:  { name: "Chillen",  kuerzel: "C", farbe: "#FAFFB2", form: "kreis" },
  arbeiten: { name: "Arbeiten", kuerzel: "A", farbe: "#FF9676", form: "dreieck" }
};
 
// Die Aktivitäten für "Was?". Jede gehört zu genau einer Rubrik (Schlüssel von oben).
const AKTIVITAETEN = [
  { text: "Karaoke",         rubrik: "musik" },
  { text: "musizieren",      rubrik: "musik" },
  { text: "feiern",          rubrik: "musik" },
  { text: "tanzen",          rubrik: "musik" },
 
  { text: "malen",           rubrik: "kunst" },
  { text: "zeichnen",        rubrik: "kunst" },
 
  { text: "Gym",             rubrik: "sport" },
  { text: "Sport machen",    rubrik: "sport" },
  { text: "wandern",         rubrik: "sport" },
  { text: "skaten",          rubrik: "sport" },
  { text: "Yoga",            rubrik: "sport" },
  { text: "schwimmen",       rubrik: "sport" },
 
  { text: "spazieren",       rubrik: "chillen" },
  { text: "im Park chillen", rubrik: "chillen" },
  { text: "essen gehen",     rubrik: "chillen" },
  { text: "Mensa",           rubrik: "chillen" },
  { text: "Spieleabend",     rubrik: "chillen" },
  { text: "was lesen",       rubrik: "chillen" },
  { text: "einkaufen",       rubrik: "chillen" },
 
  { text: "Coworking",       rubrik: "arbeiten" },
  { text: "lernen",          rubrik: "arbeiten" },
  { text: "diskutieren",     rubrik: "arbeiten" }
];
 