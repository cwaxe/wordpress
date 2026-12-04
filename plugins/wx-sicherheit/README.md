# WX Sicherheit

Härtet eine WordPress-Seite ohne Serverzugang ab. Keine Einstellungen: aktivieren, fertig. Deaktivieren stellt den alten Zustand wieder her.

- Sicherheits-Header für Website, Admin-Bereich, Anmeldeseite und REST-API: `Strict-Transport-Security` (nur über HTTPS, ohne Subdomains), `X-Frame-Options: SAMEORIGIN` und `frame-ancestors 'self'` gegen Clickjacking, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (Kamera, Mikrofon, Standort, Payment, USB aus)
- Sperrt `xmlrpc.php` komplett (HTTP 403) gegen Passwort-Rateangriffe und Pingback-Missbrauch, schaltet Pingbacks ab und entfernt `X-Pingback` und den RSD-Link
- Blendet die WordPress-Version aus (Generator-Tag, `?ver=` an Skripten und Styles wird durch einen Hash ersetzt)
- Header lassen sich per Filter `wx_sicherheit_header` anpassen
- Nicht verwenden, wenn die WordPress-App oder Jetpack XML-RPC brauchen

Zurück zur [Übersicht](../../README.md).
