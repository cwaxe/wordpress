=== WX PDF Viewer ===
Tags: pdf, viewer, pdf.js, embed, dokument
Requires at least: 6.5
Tested up to: 6.9
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPL-2.0-or-later

Ein schöner, schneller PDF-Viewer auf Basis von PDF.js – per Gutenberg-Block oder Shortcode.

== Beschreibung ==

* Modernes, aufgeräumtes Design mit Hell-/Dunkel-Modus (oder automatisch nach System)
* Übernimmt die Akzentfarbe des Themes, auf Wunsch eigene Farbe; Höhe frei wählbar
* Seitennavigation, Zoom (Automatisch, Seitenbreite, Ganze Seite, 25–500 %), Strg + Mausrad
* Seitenleiste mit Miniaturansichten
* Volltextsuche mit Trefferhervorhebung (Enter = nächster, Umschalt + Enter = vorheriger Treffer)
* Text markieren und kopieren, klickbare Links (extern und Sprünge innerhalb des PDFs)
* Vollbildmodus (auf dem iPhone als maximierte Ansicht)
* Schnell auch bei großen Dateien: Seiten werden erst gerendert, wenn sie sichtbar werden
* Gestochen scharf auf Retina-Displays
* Responsiv – passt sich jeder Breite an
* PDF.js wird lokal mitgeliefert: keine externen Server, kein CDN (DSGVO-freundlich)

== Installation ==

1. Im WordPress-Backend: Plugins → Installieren → Plugin hochladen → ZIP wählen → Aktivieren.
2. Unter Einstellungen → PDF-Viewer die Standardwerte festlegen (optional).

== Verwendung ==

Block-Editor: Block „PDF-Viewer“ einfügen und eine PDF aus der Mediathek wählen.
Alle Optionen findest du in der rechten Seitenleiste.

Shortcode:

[pdf_viewer url="https://example.com/datei.pdf"]
[pdf_viewer id="123"]

Attribute (alle optional außer url bzw. id):

* url        – Adresse der PDF-Datei
* id         – ID einer PDF aus der Mediathek
* height     – z. B. 80vh, 700px
* theme      – auto | light | dark
* accent     – eigene Farbe, z. B. #e11d48 (ohne Angabe: Akzentfarbe des Themes)
* zoom       – auto | page-width | page-fit | 25–400
* page       – Startseite
* title      – Titel über der Werkzeugleiste
* download, open, fullscreen, search, thumbnails, sidebar, textselect – yes | no

== Hinweise ==

* PDFs von fremden Domains können nur angezeigt werden, wenn deren Server CORS erlaubt
  (Header „Access-Control-Allow-Origin“). PDFs aus der eigenen Mediathek funktionieren immer.
* Das Ausblenden des Download-Buttons ist kein Kopierschutz – wer ein PDF im Browser
  sieht, kann es grundsätzlich auch speichern.

== Tastenkürzel (wenn der Viewer fokussiert ist) ==

* + / −           Zoom
* Strg/⌘ + 0      Automatischer Zoom
* ← / →           Vorherige / nächste Seite
* Pos1 / Ende     Erste / letzte Seite
* Strg/⌘ + F      Suche
* Esc             Maximierte Ansicht verlassen

== Drittanbieter ==

PDF.js 6.2.108 von Mozilla, Apache License 2.0 – siehe assets/pdfjs/LICENSE.

== Changelog ==

= 1.0.0 =
* Erste Version.
