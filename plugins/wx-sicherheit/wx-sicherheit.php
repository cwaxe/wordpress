<?php
/**
 * Plugin Name:       WX Sicherheit
 * Description:       Setzt Sicherheits-Header (HSTS, Clickjacking-Schutz, nosniff, Referrer-Policy, Permissions-Policy), sperrt xmlrpc.php und blendet die WordPress-Version aus.
 * Version:           1.1.0
 * Requires at least: 5.8
 * Requires PHP:      7.4
 * Update URI:        https://github.com/cwaxe/wordpress
 * Author:            IT-Service Waxenberger
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       wx-sicherheit
 */

defined( 'ABSPATH' ) || exit;

// Updates aus den GitHub-Releases (siehe includes/github-updater.php).
require_once __DIR__ . '/includes/github-updater.php';
WX_GitHub_Updater::register( __FILE__ );

define( 'WXSI_VERSION', '1.1.0' );

/* -------------------------------------------------------------------------
 * 1. xmlrpc.php komplett sperren
 *
 * Plugins werden geladen, bevor xmlrpc.php die Anfrage verarbeitet. Daher
 * reicht es, hier früh abzubrechen. Das deckt Passwort-Rateangriffe
 * (system.multicall) und Pingback-Missbrauch ab.
 * ---------------------------------------------------------------------- */
if ( defined( 'XMLRPC_REQUEST' ) && XMLRPC_REQUEST ) {
	status_header( 403 );
	header( 'Content-Type: text/plain; charset=utf-8' );
	echo 'XML-RPC ist auf dieser Website deaktiviert.';
	exit;
}

add_filter( 'xmlrpc_enabled', '__return_false' );
add_filter( 'pings_open', '__return_false', 20 );

// Hinweise auf XML-RPC aus Kopfzeilen und HTML entfernen.
add_filter(
	'wp_headers',
	static function ( $headers ) {
		unset( $headers['X-Pingback'] );
		return $headers;
	}
);
remove_action( 'wp_head', 'rsd_link' );

/* -------------------------------------------------------------------------
 * 2. Sicherheits-Header
 * ---------------------------------------------------------------------- */

/**
 * Liefert die zu setzenden Header.
 *
 * @return array<string,string>
 */
function wx_sicherheit_header_liste() {
	$header = array(
		// Nur eigene Seiten dürfen diese Website in einem Frame anzeigen
		// (der Customizer braucht das selbst, daher SAMEORIGIN statt DENY).
		'X-Frame-Options'         => 'SAMEORIGIN',
		'Content-Security-Policy' => "frame-ancestors 'self'",
		'X-Content-Type-Options'  => 'nosniff',
		'Referrer-Policy'         => 'strict-origin-when-cross-origin',
		'Permissions-Policy'      => 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
	);

	// HSTS nur über HTTPS senden. Ohne includeSubDomains, damit Subdomains
	// (z. B. wetter.) nicht ungewollt mitgezwungen werden.
	if ( is_ssl() ) {
		$header['Strict-Transport-Security'] = 'max-age=31536000';
	}

	/**
	 * Erlaubt Anpassungen, z. B. add_filter( 'wx_sicherheit_header', ... ).
	 */
	return apply_filters( 'wx_sicherheit_header', $header );
}

/**
 * Sendet die Header, sofern noch nichts ausgegeben wurde.
 */
function wx_sicherheit_header_senden() {
	if ( headers_sent() ) {
		return;
	}
	foreach ( wx_sicherheit_header_liste() as $name => $wert ) {
		if ( '' !== $wert ) {
			header( $name . ': ' . $wert );
		}
	}
}

// Frontend.
add_action( 'send_headers', 'wx_sicherheit_header_senden' );
// REST-API (wird vor send_headers beendet).
add_action( 'rest_api_init', 'wx_sicherheit_header_senden' );
// Admin-Bereich und Anmeldeseite (dort läuft send_headers nicht).
add_action( 'admin_init', 'wx_sicherheit_header_senden' );
add_action( 'login_init', 'wx_sicherheit_header_senden' );

/* -------------------------------------------------------------------------
 * 3. WordPress-Version ausblenden
 * ---------------------------------------------------------------------- */
remove_action( 'wp_head', 'wp_generator' );
add_filter( 'the_generator', '__return_empty_string' );

/**
 * Ersetzt ?ver=<WordPress-Version> an Skripten und Styles durch einen
 * Hash, damit die Version nicht ablesbar ist, das Cache-Busting nach
 * Updates aber erhalten bleibt.
 *
 * @param string $src URL der Datei.
 * @return string
 */
function wx_sicherheit_version_verstecken( $src ) {
	if ( ! is_string( $src ) || false === strpos( $src, 'ver=' ) ) {
		return $src;
	}
	$wp_version = get_bloginfo( 'version' );
	$query      = wp_parse_url( $src, PHP_URL_QUERY );
	if ( ! $query ) {
		return $src;
	}
	parse_str( $query, $parameter );
	if ( isset( $parameter['ver'] ) && $parameter['ver'] === $wp_version ) {
		$src = add_query_arg( 'ver', substr( md5( $wp_version . wp_salt( 'nonce' ) ), 0, 8 ), $src );
	}
	return $src;
}
add_filter( 'style_loader_src', 'wx_sicherheit_version_verstecken', 20 );
add_filter( 'script_loader_src', 'wx_sicherheit_version_verstecken', 20 );
