/*
  SNOWMACHINE: Angaben zu den zwei ZIP-Dateien unter "Ohne Startprogramm".

  Für ein Update mit dem Startprogramm muss hier nichts geändert werden: Version, Datum, Größen und die Prüfsumme
  des Startprogramms liest die Seite aus start/spiel.json. Fehlt diese Datei, gelten Version, Datum und Größe von hier.

  Nur wenn es neue ZIP-Dateien gibt, kommen ihre Werte aus Builds/Download/version.json hierher:
    dateien  Die zwei Teile, in dieser Reihenfolge.
             datei   Name der ZIP-Datei, genau wie im Release (files, file).
             bytes   Größe der ZIP-Datei in Bytes (files, bytes).
             sha256  Prüfsumme der ZIP-Datei (files, sha256).
             url     Adresse mit festem Tag. Nicht "latest": Ein späteres Release enthält diese Dateien nicht mehr.
    entpackt Größe des entpackten Spiels in Bytes, beide Teile zusammen (unpacked).
    datum    Jahr-Monat-Tag (date).
  Dieselben Werte stehen für Browser ohne JavaScript auch in index.html.
*/
window.SNOWMACHINE_DOWNLOAD = {
  dateien: [
    { datei: "Snowmachine_Dritte_Version_Teil_1.zip", bytes: 1759830484, sha256: "462f08a57e7b58ddb5a52cf83b226b983cd91b49b862f5336f9e14a4b0dfd117",
      url: "https://github.com/snowmachinedev/snowmachine/releases/download/v3/Snowmachine_Dritte_Version_Teil_1.zip" },
    { datei: "Snowmachine_Dritte_Version_Teil_2.zip", bytes: 1917749629, sha256: "39d58b4c0071f7d6a4001afb3cb2a1d00aec6590a08cee80b675306047fa4690",
      url: "https://github.com/snowmachinedev/snowmachine/releases/download/v3/Snowmachine_Dritte_Version_Teil_2.zip" }
  ],
  entpackt: 3815579794,
  version: { de: "Dritte Version", en: "Third version" },
  datum: "2026-12-31"
};
