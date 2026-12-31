/* Sprache umschalten, die Angaben aus download.js eintragen und den Eröffnungsfilm laden, aber erst nach einem Klick.
   Gesendet wird nichts, und alles kommt aus dem Ordner dieser Seite. */
(function () {
  "use strict";

  var KEY = "snowmachine-sprache";
  var root = document.documentElement;
  var data = window.SNOWMACHINE_DOWNLOAD || {};

  var words = {
    de: {
      title: "SNOWMACHINE für Windows 11 herunterladen",
      button: "Teil {n} herunterladen",
      offline: "Noch nicht online",
      offlineNote: "Die beiden Dateien sind noch nicht im Netz. Sobald sie es sind, stehen hier zwei Knöpfe zum Herunterladen.",
      zip: "ZIP-Datei {n} von {m}, Größe {s}",
      unknown: "noch offen"
    },
    en: {
      title: "Download SNOWMACHINE for Windows 11",
      button: "Download part {n}",
      offline: "Not online yet",
      offlineNote: "The two files are not on the internet yet. Once they are, two download buttons will appear here.",
      zip: "ZIP file {n} of {m}, size {s}",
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

  /* Liegt die Seite auf GitHub Pages, gehören zu ihr die Dateien des neuesten Eintrags unter "Releases" desselben Projekts. */
  function besideThisPage(name) {
    var owner = /^([a-z0-9-]+)\.github\.io$/i.exec(window.location.hostname);
    if (!owner || !name) { return ""; }
    var project = window.location.pathname.split("/")[1];
    if (!project || /\.html?$/i.test(project)) { project = window.location.hostname; }
    return "https://github.com/" + owner[1] + "/" + project + "/releases/latest/download/" + encodeURIComponent(name);
  }

  var parts = Array.isArray(data.dateien) ? data.dateien : [];

  function address(part) {
    var url = String(part.url || "").trim() || besideThisPage(part.datei);
    /* Erlaubt sind Webadressen und Dateien neben dieser Seite, sonst nichts. */
    return /^https?:\/\/\S+$/i.test(url) || !/[:\s]/.test(url) ? url : "";
  }

  function complete(part) {
    return part.bytes > 0 && /^[0-9a-f]{64}$/i.test(part.sha256 || "") && address(part) !== "";
  }

  function fill(lang) {
    var word = words[lang];
    /* Ein Teil allein nützt niemandem: Die Knöpfe kommen erst, wenn beide Teile vollständig eingetragen sind. */
    var online = parts.length > 0 && parts.every(complete);
    var all = parts.length > 0 && parts.every(function (part) { return part.bytes > 0; })
      ? parts.reduce(function (sum, part) { return sum + part.bytes; }, 0) : 0;
    /* Die ZIP-Dateien sind fast so groß wie das entpackte Spiel. Fehlt ihre Größe noch, wird damit geschätzt. */
    var room = data.entpackt ? (all || data.entpackt) + data.entpackt : 0;

    put("version", pick(data.version, lang) || word.unknown);
    put("datum", date(data.datum, lang));
    put("groesse", size(all, lang));
    put("entpackt", size(data.entpackt, lang));
    put("platz", room ? String(Math.ceil(room / 1073741824)) + " GB" : word.unknown);
    put("befehl", "Get-FileHash " + parts.map(function (part) { return ".\\" + part.datei; }).join(", ") + " | Format-List");

    parts.forEach(function (part, index) {
      var number = String(index + 1);
      put("datei-" + number, part.datei || word.unknown);
      put("groesse-" + number, size(part.bytes, lang));
      put("sha256-" + number, part.sha256 || word.unknown);
    });

    each("[data-teil]", function (link) {
      var number = link.getAttribute("data-teil");
      var part = parts[Number(number) - 1];
      link.hidden = !online || !part;
      if (link.hidden) { link.removeAttribute("href"); return; }
      link.href = address(part);
      link.textContent = word.button.replace("{n}", number);
      var line = document.createElement("span");
      line.textContent = word.zip.replace("{n}", number).replace("{m}", String(parts.length)).replace("{s}", size(part.bytes, lang));
      link.appendChild(line);
    });
    document.getElementById("knopf-aus").hidden = online;
    document.getElementById("knopf-aus-titel").textContent = word.offline;
    document.getElementById("knopf-aus-text").textContent = word.offlineNote;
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
    if (film.show) { film.show(); film.speak(lang); }
    if (keep) {
      try { window.localStorage.setItem(KEY, lang); } catch (error) { /* gesperrter Speicher: dann gilt die Wahl nur bis zum Schließen */ }
    }
  }

  /* Der Eröffnungsfilm liegt in Stücken unter film/, weil einzelne Dateien im Netz klein bleiben müssen.
     Nach dem Klick werden sie nacheinander geladen und hier wieder zu einer MP4-Datei zusammengesetzt.
     Anzahl und Größe trägt Tools/Film/eroeffnung_web.js in index.html ein. */
  var film = {
    de: {
      play: "Film abspielen", go: "Weiter laden", stop: "Anhalten",
      size: "Lädt {b} MB. Dauer 4:26 Minuten, mit Ton.",
      loading: "{a} von {b} MB geladen", paused: "Angehalten bei {a} von {b} MB",
      ready: "Der Film ist geladen. Drücke im Bild auf Abspielen.",
      failed: "Der Film ließ sich nicht ganz laden. Prüfe deine Internetverbindung und drücke auf „Weiter laden“. Was schon da ist, bleibt erhalten.",
      broken: "Dein Browser kann den Film nicht abspielen. Versuche es mit einem anderen Browser."
    },
    en: {
      play: "Play the film", go: "Continue loading", stop: "Pause loading",
      size: "Loads {b} MB. Length 4:26 minutes, with sound.",
      loading: "{a} of {b} MB loaded", paused: "Paused at {a} of {b} MB",
      ready: "The film is loaded. Press play in the picture.",
      failed: "The film could not be loaded completely. Check your internet connection and press “Continue loading”. What is already loaded is kept.",
      broken: "Your browser cannot play this film. Please try another browser."
    },
    state: "idle", message: "", parts: [], fresh: 0, run: 0, abort: null, video: null
  };

  function filmStart() {
    var box = document.getElementById("film");
    var stage = document.getElementById("film-leinwand");
    var start = document.getElementById("film-start");
    var button = document.getElementById("film-knopf");
    var bar = document.getElementById("film-balken");
    var count = Number(box.getAttribute("data-teile"));
    var part = Number(box.getAttribute("data-teilgroesse"));
    var total = Number(box.getAttribute("data-bytes"));
    if (!count || !window.fetch || !window.Blob) { return; }

    function mb(bytes, last) { return String(last ? Math.ceil(bytes / 1000000) : Math.floor(bytes / 1000000)); }
    function loaded() { return film.parts.reduce(function (sum, piece) { return sum + piece.size; }, 0) + film.fresh; }

    film.show = function () {
      var word = film[root.lang] || film.de;
      var state = film.state;
      var line = state === "idle" ? word.size : state === "loading" ? word.loading : word.paused;
      button.textContent = state === "idle" ? word.play : state === "loading" ? word.stop : word.go;
      document.getElementById("film-stand").textContent = line.replace("{a}", mb(loaded(), false)).replace("{b}", mb(total, true));
      document.getElementById("film-meldung").textContent = film.message ? word[film.message] : "";
      bar.hidden = state === "idle";
      bar.value = total ? 100 * loaded() / total : 0;
      start.hidden = state === "done";
      if (film.video) {
        film.video.setAttribute("aria-label", root.lang === "en" ? "The opening film" : "Der Eröffnungsfilm");
      }
    };

    function subtitles(lang) {
      Array.prototype.forEach.call(film.video.textTracks, function (track) { track.mode = track.language === lang ? "showing" : "disabled"; });
    }

    /* Wer die Sprache der Seite umschaltet, bekommt auch die anderen Untertitel, außer sie sind im Film ausgeschaltet. */
    film.speak = function (lang) {
      if (!film.video) { return; }
      var on = Array.prototype.some.call(film.video.textTracks, function (track) { return track.mode === "showing"; });
      if (on) { subtitles(lang); }
    };

    /* Ein Stück laden. Es zählt nur, wenn es genau so groß ist, wie es sein soll. */
    function load(number, signal) {
      var want = number < count ? part : total - part * (count - 1);
      var name = "film/teil_" + (number < 10 ? "0" : "") + number + ".bin?v=" + box.getAttribute("data-fassung");
      film.fresh = 0;
      return window.fetch(name, signal ? { signal: signal } : {}).then(function (answer) {
        if (!answer.ok) { throw new Error("HTTP " + answer.status); }
        if (!answer.body || !answer.body.getReader) { return answer.arrayBuffer().then(function (all) { return [all]; }); }
        var reader = answer.body.getReader();
        var chunks = [];
        function next() {
          return reader.read().then(function (step) {
            if (step.done) { return chunks; }
            chunks.push(step.value);
            film.fresh += step.value.byteLength;
            film.show();
            return next();
          });
        }
        return next();
      }).then(function (chunks) {
        var piece = new Blob(chunks);
        if (piece.size !== want) { throw new Error("size " + piece.size); }
        return piece;
      });
    }

    function wait(ms) { return new Promise(function (go) { window.setTimeout(go, ms); }); }

    /* Jedes Stück bekommt drei Versuche, erst dann erscheint die Meldung. */
    function all(run, tries) {
      if (run !== film.run) { return Promise.resolve(false); }
      if (film.parts.length === count) { return Promise.resolve(true); }
      return load(film.parts.length + 1, film.abort && film.abort.signal).then(function (piece) {
        if (run !== film.run) { return false; }
        film.parts.push(piece);
        film.fresh = 0;
        film.show();
        return all(run, 1);
      }, function (error) {
        if (run !== film.run) { return false; }
        film.fresh = 0;
        film.show();
        if (tries >= 3) { throw error; }
        return wait(tries * 1500).then(function () { return all(run, tries + 1); });
      });
    }

    function play() {
      var video = document.createElement("video");
      video.controls = true;
      video.setAttribute("playsinline", "");
      video.preload = "auto";
      video.poster = "bilder/film.jpg";
      [["de", "Deutsch"], ["en", "English"]].forEach(function (item) {
        var track = document.createElement("track");
        track.kind = "subtitles";
        track.srclang = item[0];
        track.label = item[1];
        track.src = "film/untertitel_" + item[0] + ".vtt?v=" + box.getAttribute("data-fassung");
        track.default = item[0] === root.lang;
        video.appendChild(track);
      });
      video.addEventListener("error", function () { film.message = "broken"; film.show(); });
      video.addEventListener("play", function () { if (film.message === "ready") { film.message = ""; film.show(); } });
      video.src = window.URL.createObjectURL(new Blob(film.parts, { type: "video/mp4" }));
      film.parts = [];
      film.video = video;
      film.state = "done";
      var focused = document.activeElement === button;
      stage.innerHTML = "";
      stage.appendChild(video);
      film.show();
      /* Browser wählen beim Laden selbst Untertitel nach ihrer eigenen Sprache aus, dann stünden zwei Sprachen im Bild. */
      subtitles(root.lang);
      ["loadedmetadata", "canplay"].forEach(function (name) {
        video.addEventListener(name, function once() { video.removeEventListener(name, once); subtitles(root.lang); });
      });
      if (focused) { video.focus(); }
      /* Manche Browser starten Ton nicht von selbst, wenn der Klick schon länger her ist. */
      var started = video.play();
      if (started && started.catch) {
        started.catch(function () { if (!film.message) { film.message = "ready"; film.show(); } });
      }
    }

    button.addEventListener("click", function () {
      film.message = "";
      film.run += 1;
      if (film.state === "loading") {
        if (film.abort) { film.abort.abort(); }
        film.fresh = 0;
        film.state = "paused";
        film.show();
        return;
      }
      film.state = "loading";
      film.abort = window.AbortController ? new AbortController() : null;
      film.show();
      all(film.run, 1).then(function (ready) { if (ready) { play(); } }, function () {
        film.state = "paused";
        film.message = "failed";
        film.show();
      });
    });
    film.show();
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
  filmStart();
})();
