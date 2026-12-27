// vorschlaege-daten.js – ausgedachte Vorschläge, bis wir echte speichern und laden
// Eine Zeile pro Vorschlag. Texte kannst du frei ändern, Zeilen kopieren oder löschen.
//   was    = die Aktivität (steht oben auf der Karte)
//   rubrik = musik, kunst, sport, chillen oder arbeiten
//   wann   = eine der Zeiten aus der Liste ZEITEN unten
//   name, alter = wer vorschlägt

// Die Reihenfolge entspricht deiner Walze. Die früheste Zeit liegt ganz vorn auf der Treppe.
const ZEITEN = ["heute", "morgen", "am Wochenende", "diese Woche", "nächste Woche", "ist egal", "weiß noch nicht"];

// Name und Form jeder Rubrik
const RUBRIK_INFO = {
  musik:    { name: "Musik",    form: "pfad" },
  kunst:    { name: "Kunst",    form: "multieck" },
  sport:    { name: "Sport",    form: "viereck" },
  chillen:  { name: "Chillen",  form: "kreis" },
  arbeiten: { name: "Arbeiten", form: "dreieck" }
};

const VORSCHLAEGE = [
  { was: "Partyyy",          rubrik: "musik", wann: "heute",         name: "Lena",   alter: 24 },
  { was: "Jamsession",       rubrik: "musik", wann: "heute",         name: "Jonas",  alter: 27 },
  { was: "Karaoke",          rubrik: "musik", wann: "morgen",        name: "Mia",    alter: 22 },
  { was: "Open Mic",         rubrik: "musik", wann: "morgen",        name: "Paul",   alter: 29 },
  { was: "Tanzen",           rubrik: "musik", wann: "am Wochenende", name: "Sara",   alter: 21 },
  { was: "Konzert",          rubrik: "musik", wann: "am Wochenende", name: "Ben",    alter: 26 },
  { was: "Gitarre üben",     rubrik: "musik", wann: "diese Woche",   name: "Emma",   alter: 23 },
  { was: "Chor",             rubrik: "musik", wann: "nächste Woche", name: "Noah",   alter: 31 },
  { was: "Musizieren",       rubrik: "musik", wann: "ist egal",      name: "Lara",   alter: 25 },
  
  { was: "Skizzen im Park",  rubrik: "kunst", wann: "heute",         name: "Tim",    alter: 28 },
  { was: "Malen",            rubrik: "kunst", wann: "morgen",        name: "Nina",   alter: 24 },
  { was: "Töpfern",          rubrik: "kunst", wann: "am Wochenende", name: "Felix",  alter: 30 },
  { was: "Museum",           rubrik: "kunst", wann: "diese Woche",   name: "Clara",  alter: 22 },
  { was: "Zeichnen",         rubrik: "kunst", wann: "ist egal",      name: "Leon",   alter: 26 },

  { was: "Yoga",             rubrik: "sport", wann: "heute",         name: "Anna",   alter: 27 },
  { was: "Joggen",           rubrik: "sport", wann: "heute",         name: "Max",    alter: 25 },
  { was: "Bouldern",         rubrik: "sport", wann: "morgen",        name: "Julia",  alter: 23 },
  { was: "Schwimmen",        rubrik: "sport", wann: "am Wochenende", name: "David",  alter: 32 },
  { was: "Skaten",           rubrik: "sport", wann: "diese Woche",   name: "Lisa",   alter: 20 },
  { was: "Volleyball",       rubrik: "sport", wann: "nächste Woche", name: "Tom",    alter: 28 },

  { was: "Im Park chillen",  rubrik: "chillen", wann: "heute",         name: "Theresa", alter: 35 },
  { was: "Spieleabend",      rubrik: "chillen", wann: "morgen",        name: "Jan",     alter: 24 },
  { was: "Kaffee trinken",   rubrik: "chillen", wann: "morgen",        name: "Hannah",  alter: 26 },
  { was: "Spazieren",        rubrik: "chillen", wann: "am Wochenende", name: "Moritz",  alter: 29 },
  { was: "Lesen",            rubrik: "chillen", wann: "ist egal",      name: "Sophie",  alter: 22 },

  { was: "Coworking",        rubrik: "arbeiten", wann: "heute",         name: "Erik",   alter: 30 },
  { was: "Lernen",           rubrik: "arbeiten", wann: "morgen",        name: "Marie",  alter: 21 },
  { was: "Bibliothek",       rubrik: "arbeiten", wann: "diese Woche",   name: "Luca",   alter: 24 },
  { was: "Diskutieren",      rubrik: "arbeiten", wann: "weiß noch nicht", name: "Zoe",  alter: 27 }
];