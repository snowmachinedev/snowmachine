/*
  SNOWMACHINE: Angaben zum Download.

  Das ist die einzige Datei, die du für eine neue Version ändern musst.
  Die Werte für datei, bytes, sha256 und datum stehen in Builds/Download/version.json.

  url      Adresse der ZIP-Datei im Netz, mit https:// am Anfang.
           Bleibt leer, wenn die Seite auf GitHub Pages liegt: Dann nimmt der Knopf die Datei
           mit dem Namen "datei" aus dem neuesten Release desselben Projekts.
           Auf jedem anderen Server sagt die Seite ohne Adresse "Noch nicht online".
  bytes    Größe der ZIP-Datei in Bytes.
  entpackt Größe des entpackten Spiels in Bytes.
  datum    Jahr-Monat-Tag.
  inhalt   Was in dieser Version steckt, deutsch und englisch.
*/
window.SNOWMACHINE_DOWNLOAD = {
  url: "",

  datei: "Snowmachine_Zweite_Version_Windows.zip",
  version: { de: "Zweite Version", en: "Second version" },
  datum: "2026-12-30",
  bytes: 2140278209,
  entpackt: 2293471273,
  sha256: "491c519d7c84f625d234b7bcd17ef1580e07c38b5660e324c9723d666aacfa83",

  inhalt: {
    de: "In dieser Version ist die Geschichte 18 Aufträge lang, mit Anfang und Ende. Eine längere Geschichte ist in Arbeit und kommt mit einer späteren Version.",
    en: "In this version the story is 18 missions long, with a beginning and an end. A longer story is being built and will come with a later version."
  }
};
