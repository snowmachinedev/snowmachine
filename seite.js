/* Sprache umschalten und die Angaben aus download.js eintragen. Es wird nichts geladen und nichts gesendet. */
(function () {
  "use strict";

  var KEY = "snowmachine-sprache";
  var root = document.documentElement;
  var data = window.SNOWMACHINE_DOWNLOAD || {};

  var words = {
    de: {
      title: "SNOWMACHINE für Windows 11 herunterladen",
      button: "Herunterladen",
      offline: "Noch nicht online",
      offlineNote: "Die Datei ist noch nicht im Netz. Sobald sie es ist, steht hier der Knopf zum Herunterladen.",
      zip: "ZIP-Datei",
      unknown: "noch offen"
    },
    en: {
      title: "Download SNOWMACHINE for Windows 11",
      button: "Download",
      offline: "Not online yet",
      offlineNote: "The file is not on the internet yet. Once it is, the download button will appear here.",
      zip: "ZIP file",
      unknown: "not known yet"
    }
  };

  function each(selector, run) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), run);
  }

  function put(name, text) {
    each('[data-wert="' + name + '"]', function (node) { node.textContent = text; });
  }

  /* Windows zählt 1 GB als 1024 x 1024 x 1024 Bytes, die Seite ebenso. */
  function size(bytes, lang) {
    if (!bytes) { return words[lang].unknown; }
    var text = (bytes / 1073741824).toFixed(1) + " GB";
    return lang === "de" ? text.replace(".", ",") : text;
  }

  function date(text, lang) {
    var part = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || "");
    if (!part) { return words[lang].unknown; }
    if (lang === "de") { return part[3] + "." + part[2] + "." + part[1]; }
    var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return Number(part[3]) + " " + months[Number(part[2]) - 1] + " " + part[1];
  }

  function pick(value, lang) {
    if (value && typeof value === "object") { return value[lang] || value.de || ""; }
    return value || "";
  }

  /* Liegt die Seite auf GitHub Pages, gehört zu ihr die neueste Datei unter "Releases" desselben Projekts. */
  function besideThisPage() {
    var owner = /^([a-z0-9-]+)\.github\.io$/i.exec(window.location.hostname);
    if (!owner || !data.datei) { return ""; }
    var project = window.location.pathname.split("/")[1];
    if (!project || /\.html?$/i.test(project)) { project = window.location.hostname; }
    return "https://github.com/" + owner[1] + "/" + project + "/releases/latest/download/" + encodeURIComponent(data.datei);
  }

  function fill(lang) {
    var word = words[lang];
    var url = String(data.url || "").trim() || besideThisPage();
    /* Erlaubt sind Webadressen und Dateien neben dieser Seite, sonst nichts. */
    var online = url !== "" && (/^https?:\/\/\S+$/i.test(url) || !/[:\s]/.test(url));

    put("version", pick(data.version, lang) || word.unknown);
    put("datum", date(data.datum, lang));
    put("groesse", size(data.bytes, lang));
    put("entpackt", size(data.entpackt, lang));
    put("platz", data.bytes && data.entpackt ? String(Math.ceil((data.bytes + data.entpackt) / 1073741824)) + " GB" : word.unknown);
    put("datei", data.datei || word.unknown);
    put("sha256", data.sha256 || word.unknown);
    put("inhalt", pick(data.inhalt, lang));
    put("befehl", "Get-FileHash .\\" + (data.datei || "Snowmachine.zip"));

    var link = document.getElementById("knopf");
    var off = document.getElementById("knopf-aus");
    link.hidden = !online;
    off.hidden = online;
    if (online) {
      link.href = url;
      link.textContent = word.button + " (" + word.zip + ", " + size(data.bytes, lang) + ")";
    } else {
      link.removeAttribute("href");
      document.getElementById("knopf-aus-titel").textContent = word.offline;
      document.getElementById("knopf-aus-text").textContent = word.offlineNote;
    }
  }

  function show(lang, keep) {
    root.lang = lang;
    document.title = words[lang].title;
    each("[data-alt-en]", function (image) {
      if (!image.hasAttribute("data-alt-de")) { image.setAttribute("data-alt-de", image.alt); }
      image.alt = image.getAttribute("data-alt-" + lang);
    });
    each("[data-label-en]", function (node) {
      if (!node.hasAttribute("data-label-de")) { node.setAttribute("data-label-de", node.getAttribute("aria-label")); }
      node.setAttribute("aria-label", node.getAttribute("data-label-" + lang));
    });
    each("[data-sprache]", function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-sprache") === lang));
    });
    fill(lang);
    if (keep) {
      try { window.localStorage.setItem(KEY, lang); } catch (error) { /* gesperrter Speicher: dann gilt die Wahl nur bis zum Schließen */ }
    }
  }

  function first() {
    /* Ein Link mit ?lang=en öffnet die Seite gleich auf Englisch. */
    var asked = /[?&]lang=(de|en)\b/.exec(window.location.search);
    if (asked) { return asked[1]; }
    try {
      var kept = window.localStorage.getItem(KEY);
      if (kept === "de" || kept === "en") { return kept; }
    } catch (error) { /* siehe oben */ }
    return "de";
  }

  each("[data-sprache]", function (button) {
    button.addEventListener("click", function () { show(button.getAttribute("data-sprache"), true); });
  });
  root.classList.add("mit-js");
  show(first(), false);
})();
