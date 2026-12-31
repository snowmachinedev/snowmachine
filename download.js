/*
  SNOWMACHINE: Angaben zum Download.

  Das ist die einzige Datei, die du für neue ZIP-Dateien ändern musst.
  Die Werte stehen in Builds/Download/version.json:
    files, file     nach datei
    files, bytes    nach bytes
    files, sha256   nach sha256
    unpacked        nach entpackt
    date            nach datum

  dateien  Die zwei Teile, in dieser Reihenfolge.
           datei   Name der ZIP-Datei, genau wie im Release.
           bytes   Größe der ZIP-Datei in Bytes. 0 heißt: noch nicht eingetragen.
           sha256  Prüfsumme der ZIP-Datei. Leer heißt: noch nicht eingetragen.
           url     Nur nötig, wenn die Seite nicht auf GitHub Pages liegt: Adresse der Datei, mit https:// am Anfang.
                   Auf GitHub Pages nehmen die Knöpfe die Dateien mit diesen Namen aus dem neuesten Release desselben Projekts.
  entpackt Größe des entpackten Spiels in Bytes, beide Teile zusammen.
  datum    Jahr-Monat-Tag.

  Die Knöpfe erscheinen erst, wenn bei beiden Teilen bytes und sha256 stehen. Bis dahin sagt die Seite "Noch nicht online".
*/
window.SNOWMACHINE_DOWNLOAD = {
  dateien: [
    { datei: "Snowmachine_Dritte_Version_Teil_1.zip", bytes: 1759830484, sha256: "462f08a57e7b58ddb5a52cf83b226b983cd91b49b862f5336f9e14a4b0dfd117" },
    { datei: "Snowmachine_Dritte_Version_Teil_2.zip", bytes: 1917749629, sha256: "39d58b4c0071f7d6a4001afb3cb2a1d00aec6590a08cee80b675306047fa4690" }
  ],
  entpackt: 3815579794,
  version: { de: "Dritte Version", en: "Third version" },
  datum: "2026-12-31"
};
