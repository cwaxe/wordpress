# Änderungen

Ein Abschnitt je Paket und Version, Überschrift `## <paket> <version>`.
Der Abschnitt wird beim Release als Beschreibung übernommen.

## wx-sicherheit 1.1.0

- Erste Version: setzt Sicherheits-Header (HSTS, Clickjacking-Schutz, nosniff, Referrer-Policy, Permissions-Policy) für Website, Admin, Anmeldeseite und REST-API.
- Sperrt `xmlrpc.php` komplett (HTTP 403), schaltet Pingbacks ab und entfernt `X-Pingback` und den RSD-Link.
- Blendet die WordPress-Version aus (Generator-Tag und `?ver=` an Skripten und Styles).
- Keine Einstellungen nötig; Header per Filter `wx_sicherheit_header` anpassbar.
- Automatische Updates aus den Releases auf GitHub.

## wx-pdf-viewer 1.0.0

- Erste Version: PDF-Viewer auf Basis von PDF.js mit Block „PDF-Viewer“ und Shortcode `[pdf_viewer]`.
- Seitennavigation, Zoom, Vollbild, Seitenleiste mit Miniaturansichten, Suche mit Trefferhervorhebung, markierbarer Text und anklickbare Links.
- Übernimmt die Akzentfarbe des Themes (WX Easy Template, LSV Flugplatz, Farbpalette von Block-Themes); eine eigene Farbe lässt sich je Viewer oder unter *Einstellungen → PDF-Viewer* festlegen.
- Hell, Dunkel oder automatisch; Höhe und Funktionen einstellbar.
- PDF.js wird mitgeliefert, keine externen Server (DSGVO-freundlich).
- Automatische Updates aus den Releases auf GitHub.

## wx-schwerpunkt 1.1.4

- Flugzeit-Kachel: Muss für den Schwerpunkt eine Restmenge im Tank bleiben, wird nur die Zeit bis zu dieser Restmenge angezeigt (z. B. „bei 19 l/h bis 8 l Rest, ohne Reserve“).

## wx-schwerpunkt 1.1.3

- Wandert der Schwerpunkt mit leerem Tank aus dem zulässigen Bereich, nennt der Hinweis jetzt die Mindestmenge, die bis zur Landung im Tank bleiben muss.

## wx-schwerpunkt 1.1.2

- Einstellung „Tankinhalt nutzbar“ heißt jetzt „Max. Tankinhalt“ – gemeint ist die Menge, die getankt werden kann (Bristell: 120 l, davon 119 l ausfliegbar).
- Flugzeit-Kachel mit Hinweis „ohne Reserve“.

## wx-schwerpunkt 1.1.1

- Kraftstoffkachel nennt den Tankinhalt mit Wert („begrenzt durch Tankinhalt 120 l“).
- Vorgabe für neue Installationen: Bristell D-MDMP mit 120 l nutzbarem Tankinhalt.

## wx-schwerpunkt 1.1.0

- Neu: Kachel „Max. Kraftstoff bei dieser Beladung“. Begrenzt durch MTOM, beide Schwerpunktgrenzen und – falls eingetragen – den nutzbaren Tankinhalt; die begrenzende Grenze wird genannt.
- Liegt der Schwerpunkt ohne Kraftstoff zu weit hinten, wird zusätzlich die nötige Mindestmenge angezeigt.
- Ergebnisse erscheinen, sobald die Pflichtposten (z. B. Pilot) eingetragen sind; die Kraftstoffangabe ist nicht mehr nötig.

## wx-popup 1.0.0

- Erste Version: Pop-ups mit Inhalt aus dem Block-Editor, Zeitraum, Seitenauswahl, Verzögerung und Wiederholung (jedes Mal, einmal pro Besuch oder nach X Tagen) – ohne Cookies.
- Vorschau und Status in der Liste, Links auf `#popup-123` öffnen ein Pop-up von Hand.
- Übernimmt beim Aktivieren alle Pop-ups aus Popup Maker.
- Automatische Updates aus den Releases auf GitHub.

## wx-webcam-archive 1.6.3

- `[webcam_aktuell link="bild"]`: In der Lightbox steht jetzt „Schwelle 03 · 27. November 2026, 09:50 Uhr“ statt Kameraname und Zeit ohne Abstand. Die Unterschrift wird beim automatischen Nachladen mit aktualisiert.

## wx-schwerpunkt 1.0.0

- Erste Version: Rechner für Masse und Schwerpunkt mit `[schwerpunkt]`, bisher Teil des Themes LSV Flugplatz.
- Flugzeuge, Hebelarme, Grenzen, Kraftstoffdaten und Zuladungsposten unter *Einstellungen → Schwerpunkt* pflegbar; beliebig viele Flugzeuge mit `[schwerpunkt flugzeug="…"]`.
- Datum der Wägung wird unter dem Rechner angezeigt, optionale Prüfung des nutzbaren Tankinhalts.
- Automatische Updates aus den Releases auf GitHub.

## lsv-flugplatz 1.2.9

- Kachel-Bezeichnungen mit etwas weniger Buchstabenabstand und Silbentrennung, damit lange Wörter wie „Reisegeschwindigkeit“ nicht mitten im Wort umbrechen.

## lsv-flugplatz 1.2.8

- Kacheln ohne hellblauen Streifen oben: feine Kante statt Streifen, die Bezeichnung steht klein in Versalien und hellblau über dem Wert. Gilt für den Stil „LSV Kachel“, die Wetterkacheln und die Vorschau im Block-Editor.
- Neue Farbvariablen `--akzent-hell` (Bezeichnungen) und `--kante` (Rand der Kacheln).

## lsv-flugplatz 1.2.7

- Brotkrumen über dem Seitentitel (z. B. „Startseite › Über den Verein › Die Vorstandschaft“). Der Pfad folgt dem Hauptmenü; Seiten außerhalb des Menüs nutzen die Seitenhierarchie, Beiträge die Beitragsseite. Nicht auf der Startseite.
- Menü: Ein Tipp auf die Beschriftung eines Menüpunkts mit Unterpunkten klappt das Untermenü auf, nicht nur der Pfeil. Hat der Menüpunkt ein eigenes Ziel, öffnet auf dem Handy der erste Tipp das Untermenü und der zweite die Seite.

## lsv-flugplatz 1.2.6

- Der Schwerpunktrechner ist in das Plugin WX Schwerpunkt umgezogen. Vor diesem Update das Plugin installieren, sonst zeigt `[schwerpunkt]` nichts mehr an.

## lsv-flugplatz 1.2.5

- Schwerpunktrechner: Alle Eingabefelder sind bei jedem Aufruf leer, auch beim Zurückblättern im Browser. Ergebnisse erscheinen, sobald das Pilotengewicht eingetragen ist.
- Schwerpunktrechner: Spaltenüberschriften „Arm“ und „Moment“ rechtsbündig wie die Werte.

## lsv-flugplatz 1.2.4

- Schwerpunktrechner steht jetzt wie der übrige Inhalt mittig auf der Seite.

## lsv-flugplatz 1.2.3

- Neu: Shortcode `[schwerpunkt]` – Masse und Schwerpunkt der Bristell D-MDMP direkt auf der Seite berechnen, ersetzt die Google-Tabelle. Prüft Startmasse, Schwerpunktgrenzen, Zuladungsgrenzen und den Schwerpunkt bei leerem Tank. Flugzeugdaten lassen sich per Attribut anpassen.

## lsv-flugplatz 1.2.2

- Keine Rahmen mehr um Bilder im ganzen Theme: Spalten mit nur einem Bild oder Webcambild haben auf allen Seiten keine Karte, die Karte von `[webcam_aktuell]` ist überall abgeschaltet.
- Bildstile „Rahmen“ und „Bilderrahmen“ zeigen nur noch abgerundete Ecken, ohne Schatten oder blauen Rand.
- Der Bildstil „LSV Karte“ entfällt.
- Der Block-Editor zeigt die Spalten genauso an.

## lsv-flugplatz 1.2.1

- Startseite: Spalten mit nur einem Bild oder Webcambild haben keine blaue Karte mehr, die Bilder liegen direkt auf dem Seitenhintergrund.
- Die Karte von `[webcam_aktuell]` (WX Webcam Archive) wird auf der Startseite ausgeblendet.

## wx-webcam-archive 1.6.2

- `[webcam_aktuell]` holt das neueste Bild sofort beim Laden der Seite und beim Zurückwechseln in den Tab, nicht erst nach Ablauf des Intervalls. Damit stimmt das Bild auch, wenn die Seite aus einem Cache kommt.
- Neu: `link="bild"` – ein Klick öffnet das aktuelle Bild in voller Größe.
- Der Link ins Archiv zeigt nach einer Aktualisierung auf den Tag des neuen Bildes.

## wx-easy-maintenance 1.0.0

- Erste Version: Wartungsmodus mit Wartungsseite (HTTP 503), einstellbarer Berechtigung, optionalem Enddatum, Schnell-Umschalter in der Admin-Leiste sowie anpassbarer Überschrift, Nachricht und Farben.
- Automatische Updates aus den Releases auf GitHub.

## lsv-wetter 1.2.3

- Bezeichnungen der Wetterkacheln mit etwas weniger Buchstabenabstand und Silbentrennung.

## lsv-wetter 1.2.2

- Wetterkacheln ohne hellblauen Streifen oben: feine Kante statt Streifen, die Bezeichnung (Wind, QNH …) steht klein in Versalien und hellblau. Übernimmt `--akzent-hell` und `--kante` aus dem Theme LSV Flugplatz.

## lsv-wetter 1.2.1

- Hersteller ist jetzt IT-Service Waxenberger.

## wx-easy-backup 1.2.1

- Hersteller ist jetzt IT-Service Waxenberger.

## wx-easy-calendar 2.2.1

- Hersteller ist jetzt IT-Service Waxenberger.

## wx-lightbox 1.2.1

- Hersteller ist jetzt IT-Service Waxenberger.

## wx-webcam-archive 1.6.1

- Hersteller ist jetzt IT-Service Waxenberger.

## wx-easy-calendar 2.2.0

Der Terminkalender geht in WX Easy Calendar auf – ein Kalender-Plugin statt zwei.

- **Umstieg vom Terminkalender:** Ist er installiert, wird er abgeschaltet. Beim nächsten Aufruf im Backend werden alle Termine, Serien, Kategorien (mit Farben), Orte, Veranstalter, Bilder und Einstellungen übernommen. Die Termine behalten ihre ID. Gleichnamige Kategorien, Orte und Veranstalter werden zusammengelegt.
- `[terminkalender]` und `[veranstaltungskalender]` funktionieren weiter, alte Terminseiten (`/termin/…`) und iCal-Abos werden weitergeleitet.
- **Übernahme aus The Events Calendar** unter *Kalender → Einstellungen*, wiederholbar, mit Weiterleitung der alten Links.
- Kurzanleitung für Redakteure als PDF, verlinkt unter *Kalender → Einstellungen*.
- Diese Version muss auf Seiten mit dem Terminkalender einmal von Hand hochgeladen werden.

## wx-easy-template 1.12.0

- Updates direkt aus dem GitHub-Repository: Neue Versionen erscheinen unter *Dashboard → Aktualisierungen* und *Design → Themes* und lassen sich mit einem Klick oder automatisch installieren.
- Ist das Theme in einem anderen Ordner installiert (z. B. noch „dunkel-schlicht“), ersetzt das Update trotzdem das bestehende Theme.
## lsv-wetter 1.2.0

- Automatische Updates: Neue Versionen erscheinen direkt in WordPress unter *Plugins* und *Dashboard → Aktualisierungen*, bezogen aus den Releases auf GitHub. Automatische Aktualisierungen sind beim ersten Mal eingeschaltet und lassen sich in der Plugin-Liste abschalten.
- „Details ansehen“ zeigt die Änderungen aller Versionen.
- Diese Version muss noch einmal von Hand hochgeladen werden, alle folgenden kommen automatisch.

## terminkalender 1.4.0

- Automatische Updates: Neue Versionen erscheinen direkt in WordPress unter *Plugins* und *Dashboard → Aktualisierungen*, bezogen aus den Releases auf GitHub. Automatische Aktualisierungen sind beim ersten Mal eingeschaltet und lassen sich in der Plugin-Liste abschalten.
- „Details ansehen“ zeigt die Änderungen aller Versionen.
- Diese Version muss noch einmal von Hand hochgeladen werden, alle folgenden kommen automatisch.

## wx-easy-backup 1.2.0

- Automatische Updates: Neue Versionen erscheinen direkt in WordPress unter *Plugins* und *Dashboard → Aktualisierungen*, bezogen aus den Releases auf GitHub. Automatische Aktualisierungen sind beim ersten Mal eingeschaltet und lassen sich in der Plugin-Liste abschalten.
- „Details ansehen“ zeigt die Änderungen aller Versionen.
- Diese Version muss noch einmal von Hand hochgeladen werden, alle folgenden kommen automatisch.

## wx-easy-calendar 2.1.0

- Automatische Updates: Neue Versionen erscheinen direkt in WordPress unter *Plugins* und *Dashboard → Aktualisierungen*, bezogen aus den Releases auf GitHub. Automatische Aktualisierungen sind beim ersten Mal eingeschaltet und lassen sich in der Plugin-Liste abschalten.
- „Details ansehen“ zeigt die Änderungen aller Versionen.
- Diese Version muss noch einmal von Hand hochgeladen werden, alle folgenden kommen automatisch.

## wx-lightbox 1.2.0

- Automatische Updates: Neue Versionen erscheinen direkt in WordPress unter *Plugins* und *Dashboard → Aktualisierungen*, bezogen aus den Releases auf GitHub. Automatische Aktualisierungen sind beim ersten Mal eingeschaltet und lassen sich in der Plugin-Liste abschalten.
- „Details ansehen“ zeigt die Änderungen aller Versionen.
- Diese Version muss noch einmal von Hand hochgeladen werden, alle folgenden kommen automatisch.

## wx-webcam-archive 1.6.0

- Automatische Updates: Neue Versionen erscheinen direkt in WordPress unter *Plugins* und *Dashboard → Aktualisierungen*, bezogen aus den Releases auf GitHub. Automatische Aktualisierungen sind beim ersten Mal eingeschaltet und lassen sich in der Plugin-Liste abschalten.
- „Details ansehen“ zeigt die Änderungen aller Versionen.
- Diese Version muss noch einmal von Hand hochgeladen werden, alle folgenden kommen automatisch.

## wx-easy-template 1.11.0

- Eingebauter Kalender auf dem Stand von WX Easy Calendar 2.0.1: Wochenansicht, Kategorie-Filter mit Mehrfachauswahl, Suche, Bildvorschau beim Darüberfahren, Vorschaubilder, Detailfenster und vergrößerbare Bilder.
- Im Backend: Serien an mehreren Wochentagen oder monatlich mit Ausfallterminen, Orte mit Adresse, Veranstalter, freie Ortseingabe, Termin kopieren und *Kalender → Aufräumen*.
- „In Kalender eintragen“, Kalender-Abo (iCal), Karten-Link und Daten für die Google-Suche.
- Farben folgen weiter dem gewählten Farbschema in Hell und Dunkel; Bilder öffnen sich in der eingebauten Lightbox.
- Bestehende Termine, Kategorien, Einstellungen und Shortcodes bleiben unverändert. Benötigt WordPress 6.2 oder neuer.

## wx-easy-calendar 2.0.1

- Erkennt die im WX Easy Template eingebaute Lightbox und nutzt sie statt der eigenen, damit sich Bilder nicht doppelt öffnen.

## wx-easy-calendar 2.0.0

Übernimmt die Verbesserungen aus dem Terminkalender, im bisherigen WX-Aussehen. Vorhandene Termine, Kategorien, Farben, Einstellungen und Shortcodes bleiben unverändert.

- **Termine & Backend:** übersichtliche Eingabe direkt unter dem Titel mit Beginn/Ende, Uhrzeit bis, Schalter „Ganztägig“. Termine ohne Uhrzeit gelten wie bisher als ganztägig.
- **Serien:** jede Woche oder alle 2 Wochen an mehreren Tagen (z. B. Dienstag und Donnerstag), monatlich am gleichen Tag, am 2. Samstag oder am letzten Freitag, mit Enddatum und Ausfallterminen.
- **Orte und Veranstalter:** Orte mit Adresse und Veranstalter mit Telefon, E-Mail und Webseite als Listen zum Auswählen oder direkt neu anlegen. Den Ort kann man auch frei eingeben, nur für diesen Termin; bisherige Ortsangaben bleiben so erhalten.
- **Termin kopieren**, Terminliste im Backend mit „Kommende / Vergangene“, Spalte für Serien.
- **Aufräumen:** neue Seite *Kalender → Aufräumen* löscht alte Termine (älter als 1–24 Monate) in den Papierkorb oder endgültig, optional täglich automatisch.
- **Ansichten & Filter:** neue Wochenansicht (Liste | Woche | Monat | Jahr), auf dem Handy als Tagesliste. Kategorie-Filter mit Mehrfachauswahl als Knöpfe und eine Suche.
- **Bilder:** Beitragsbild als Vorschaubild in der Liste und in der Woche, Vorschau beim Darüberfahren mit der Maus, Detailfenster beim Anklicken eines Termins. Alle Bilder auf der Terminseite lassen sich anklicken und vergrößern. Ist WX Lightbox aktiv, übernimmt sie, sonst eine eigene kleine Lightbox.
- **Teilen & Google:** „In Kalender eintragen“ (.ics) pro Termin, Kalender-Abo (iCal) für alle Termine, Karten-Link zur Adresse, Link „Zum Kalender“ und strukturierte Daten (schema.org/Event) für die Google-Suche.
- Neue Shortcode-Optionen: `ansicht="woche"`, `suche="nein"`, `[termine_liste bilder="ja"]`.
- Benötigt WordPress 6.2 oder neuer.

## terminkalender 1.3.1

- Kurzanleitung für Redakteure beigelegt: als PDF im Plugin (verlinkt unter *Termine → Einstellungen*) und zum Lesen auf GitHub unter `plugins/terminkalender/docs/ANLEITUNG.md`.

## terminkalender 1.3.0

- Neue Seite *Termine → Aufräumen*: alte Termine (älter als 1, 3, 6, 12 oder 24 Monate) in den Papierkorb verschieben oder endgültig löschen. Die Anzahl steht vorher dabei, es wird jedes Mal nachgefragt.
- Bei Serien zählt das Ende der Serie; laufende Serien bleiben erhalten. Kategorien, Orte, Veranstalter und Bilder bleiben unverändert.
- Optional automatisch: täglich alte Termine in den Papierkorb verschieben.

## terminkalender 1.2.0

- Neue Wochenansicht (Monat | Woche | Liste), auf dem Handy als Tagesliste. Auch als Startansicht und per `[terminkalender ansicht="woche"]`.
- Bildvorschau: beim Darüberfahren mit der Maus, als Vorschaubild in der Terminliste und in der Woche, groß im Detailfenster.
- Bilder sind automatisch anklickbar und öffnen sich vergrößert – in der Terminbeschreibung, beim Beitragsbild und im Detailfenster. Ist WX Lightbox aktiv, übernimmt sie, sonst eine eigene kleine Lightbox.
- Ort frei eingeben: Ort und optional Adresse nur für diesen Termin, ohne ihn in der Ortsliste zu speichern.

## terminkalender 1.1.0

- Wöchentliche Serien an mehreren Tagen, z. B. jeden Dienstag und Donnerstag oder alle 2 Wochen am Montag, Mittwoch und Freitag.
- Der Wochentag des Beginns ist immer dabei; weitere Tage per Klick dazuwählen.

## terminkalender 1.0.0

- Erste Version: eigener Veranstaltungskalender mit vereinfachtem Backend (Termine, Kategorien mit Farbe, Orte mit Adresse, Veranstalter mit Kontakt, Bild, einfache Serien).
- Monats- und Listenansicht, Kategorie-Filter mit Mehrfachauswahl, Suche, Detailfenster, eigene Terminseiten, iCal-Export und -Abo.
- Übernimmt alle Daten aus „The Events Calendar“ und leitet dessen alte Adressen weiter.

## wx-easy-template 1.10.1

- Hauptmenü und Seiten-Navigation zeigen beliebig viele Ebenen statt höchstens drei.
- Ruhigere Untermenüs mit erkennbarem aktivem Pfad; tiefere Ebenen werden nicht mehr abgeschnitten.
- Untermenüs am rechten Bildschirmrand öffnen nach links.
- Mobiles Menü mit Trennlinien, Einrückung und größeren Untermenü-Buttons.

## wx-easy-template 1.10.0

- Neuer Name: WX Easy Template (vorher einfaches-template-wx, Ordner dunkel-schlicht).
- Übernimmt beim ersten Aktivieren die Customizer-Einstellungen, Menüs, Logo und das zusätzliche CSS der Vorgänger-Version.

## wx-easy-calendar 1.4.0

- Neuer Name: WX Easy Calendar (vorher Einfacher Kalender). Termine, Kategorien, Einstellungen und Shortcodes bleiben gleich.
- Schaltet eine noch aktive Vorgänger-Version beim Aktivieren selbst ab.

## wx-lightbox 1.1.0

- Neuer Name: WX Lightbox (vorher Soft Blur Lightbox). Einstellungen bleiben erhalten.
- Schaltet eine noch aktive Vorgänger-Version beim Aktivieren selbst ab und verhindert, dass sie beim Löschen die Einstellungen entfernt.

## wx-webcam-archive 1.5.0

- Neuer Name: WX Webcam Archive (vorher Webcam Archiv). Kameras, Bilder, Einstellungen und Shortcodes bleiben gleich.
- Schaltet eine noch aktive Vorgänger-Version beim Aktivieren selbst ab und verhindert, dass sie beim Löschen Einstellungen und Bilderliste entfernt.

## wx-easy-backup 1.1.0

- Neuer Name: WX Easy Backup (vorher WP Komplett-Backup & Umzug). Backups der alten Version lassen sich weiter einspielen.
- WP-CLI-Befehl heißt jetzt `wp wx-easy-backup`, `wp komplett-backup` funktioniert weiterhin.
- Beim Einspielen eines alten Backups wird die alte Plugin-Version nicht wieder angelegt, sondern durch WX Easy Backup ersetzt.

## lsv-flugplatz 1.2.0

- Erste Version in diesem Repo.

## lsv-wetter 1.1.0

- Erste Version in diesem Repo.
