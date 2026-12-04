=== WX Sicherheit ===
Tags: sicherheit, security headers, hsts, xmlrpc, härtung
Requires at least: 5.8
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.1.0
License: GPL-2.0-or-later

Setzt Sicherheits-Header, sperrt xmlrpc.php und blendet die WordPress-Version aus. Ohne Einstellungen, ohne Serverzugang.

== Beschreibung ==

* Sicherheits-Header für Website, Admin, Anmeldeseite und REST-API:
  Strict-Transport-Security (nur über HTTPS, ohne includeSubDomains), X-Frame-Options SAMEORIGIN,
  Content-Security-Policy frame-ancestors 'self', X-Content-Type-Options nosniff,
  Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy
* xmlrpc.php wird komplett gesperrt (HTTP 403), Pingbacks aus, X-Pingback und RSD-Link entfernt
* WordPress-Version aus Generator-Tag und ?ver= von Skripten und Styles entfernt
* Anpassbar per Filter wx_sicherheit_header
* Nicht verwenden, wenn die WordPress-App oder Jetpack XML-RPC brauchen

== Changelog ==

= 1.1.0 =
* Erste Version im Repo, mit automatischen Updates aus GitHub.
