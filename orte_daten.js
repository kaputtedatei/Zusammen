// beinhaltet Informationen zu den Orten des Orte-Screens



const ORTE = [

  /* Feste */
  {
    name: "Südstraßenfestival", lage: "//Info", rubriken: ["chillen", "musik", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Kimiko", lage: "//Info", rubriken: ["musik"],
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
    name: "Stadtglühen", lage: "//Info", rubriken: ["chillen", "musik"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "OpenHof", lage: "//Info", rubriken: ["chillen", "musik", "kunst"],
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
    beschreibung: [
      "Literatur- und Kulturcafé, das als offener Treffpunkt für Literaturinteressierte dient. Neben Kaffee und einer gemütlichen Atmosphäre zum Lesen, Arbeiten und Begegnen bietet es Raum für Lesungen, Buchclubs, Gespräche und weitere Literatur- und Kulturveranstaltungen.",
          { text: "Website", url: "https://cafe-vers.com/" },
    ],
    oeffnung: "DI-SA: 10-22, SO: 11-18"
  },
  {
    name: "Chico Mendes", lage: "//Info", rubriken: ["chillen", "musik", "arbeiten"],
    beschreibung: [
      "Ein von der Katholischen Hochschulgemeinde betriebener Begegnungsort, der tagsüber als Lerncafé dient und abends zur Spielekneipe wird. Neben einer großen Auswahl an Gesellschaftsspielen gibt es regelmäßige Spieleabende, Karaoke, Konzerte und eine Kegelbahn.",
      { text: "Instagram", url: "https://www.instagram.com/chicomendesaachen/" },
    ],
    oeffnung: "MO-FR: ab 9, SA: ab 18"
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
  
  
  
  
  
  
    /* Uni */
  {
    name: "RWTH Bib", lage: "//Info", rubriken: ["arbeiten"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Mogam", lage: "//Info", rubriken: ["arbeiten"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Campusgarten", lage: "//Info", rubriken: ["chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Hochschulsportzentrum", lage: "//Info", rubriken: ["sport"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Unikino", lage: "//Info", rubriken: ["chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
    
  
  
  
  
  
  /* Kultur */
  {
    name: "diffus.space", lage: "//Info", rubriken: ["chillen", "musik", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "die Raststätte", lage: "//Info", rubriken: ["chillen", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Annahalle", lage: "//Info", rubriken: ["chillen", "kunst"],
    beschreibung:
    "Vielseitig nutzbarer Veranstaltungs- und Begegnungsraum in der Aachener Innenstadt, der unter anderem für kulturelle Veranstaltungen, kreative Projekte, Pop-up-Angebote und gemeinschaftliche Aktionen genutzt wird.",
    oeffnung: "XXX"
  },
  {
    name: "Gemeinschaftsgarten HirschGrün", lage: "//Info", rubriken: ["chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Apollo", lage: "//Info", rubriken: ["chillen", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Institut Francais", lage: "//Info", rubriken: ["chillen"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "KingzCorner", lage: "//Info", rubriken: ["chillen", "kunst", "musik"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
  {
    name: "Ludwigforum", lage: "//Info", rubriken: ["kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
      
  
  
  
  
  
  /* random */
  {
    name: "VHS Aachen", lage: "//Info", rubriken: ["sport", "chillen", "musik", "kunst"],
    beschreibung: "XXX",
    oeffnung: "XXX"
  },
];






ORTE.sort((a, b) =>
  a.name.localeCompare(b.name, "de", { sensitivity: "base" })
);

const RUBRIKEN_REIHENFOLGE = ["chillen", "sport", "kunst", "musik", "arbeiten"];

ORTE.forEach(ort => {
  ort.rubriken.sort((a, b) =>
    RUBRIKEN_REIHENFOLGE.indexOf(a) - RUBRIKEN_REIHENFOLGE.indexOf(b)
  );
});