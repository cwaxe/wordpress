# WX PDF Viewer

Zeigt PDFs direkt auf der Seite in einem schönen, schnellen Viewer auf Basis von PDF.js.

- Hell, Dunkel oder automatisch nach System; übernimmt die Akzentfarbe des Themes (WX Easy Template, LSV Flugplatz, Block-Themes), auf Wunsch eigene Farbe
- Seitennavigation, Zoom (Automatisch, Seitenbreite, Ganze Seite, Prozent, Strg + Mausrad), Vollbild
- Seitenleiste mit Miniaturansichten, Suche mit Trefferhervorhebung
- Text markier- und kopierbar, Links im PDF anklickbar (auch Sprünge im Dokument)
- Seiten werden erst gerendert, wenn sie sichtbar werden – flüssig auch bei großen PDFs, scharf auf Retina
- PDF.js wird mitgeliefert, nichts wird von fremden Servern geladen

Einfügen mit dem Block „PDF-Viewer“ oder per Shortcode:

```
[pdf_viewer id="123"]
[pdf_viewer url="/wp-content/uploads/katalog.pdf" height="600px" theme="dark" accent="#e11d48" title="Katalog 2026"]
```

Weitere Attribute: `zoom` (auto, page-width, page-fit, 25–400), `page`, sowie `download`, `open`, `fullscreen`, `search`, `thumbnails`, `sidebar`, `textselect` (yes/no).

Einstellungen: *Einstellungen → PDF-Viewer* (Standardwerte für alle Viewer).
PDFs von fremden Domains erscheinen nur, wenn deren Server CORS erlaubt. Benötigt WordPress 6.5.

Zurück zur [Übersicht](../../README.md).
