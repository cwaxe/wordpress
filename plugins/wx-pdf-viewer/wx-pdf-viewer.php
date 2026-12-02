<?php
/**
 * Plugin Name:       WX PDF Viewer
 * Description:       Ein schöner, schneller PDF-Viewer auf Basis von PDF.js – per Gutenberg-Block oder Shortcode [pdf_viewer]. Alle Dateien werden lokal ausgeliefert (kein CDN, DSGVO-freundlich).
 * Version:           1.0.0
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Update URI:        https://github.com/cwaxe/wordpress
 * Author:            IT-Service Waxenberger
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       wx-pdf-viewer
 */

defined( 'ABSPATH' ) || exit;

// Updates aus den GitHub-Releases (siehe includes/github-updater.php).
require_once __DIR__ . '/includes/github-updater.php';
WX_GitHub_Updater::register( __FILE__ );

define( 'WXPDF_VERSION', '1.0.0' );
define( 'WXPDF_FILE', __FILE__ );
define( 'WXPDF_PATH', plugin_dir_path( __FILE__ ) );
define( 'WXPDF_URL', plugin_dir_url( __FILE__ ) );

require_once WXPDF_PATH . 'includes/settings.php';
require_once WXPDF_PATH . 'includes/viewer.php';
require_once WXPDF_PATH . 'includes/block.php';

/**
 * Assets registrieren (werden nur geladen, wenn ein Viewer auf der Seite ist).
 */
function wxpdf_register_assets() {
	wp_register_style( 'wxpdf-viewer', WXPDF_URL . 'assets/css/viewer.css', array(), WXPDF_VERSION );
	wp_register_script_module( 'wxpdf-viewer', WXPDF_URL . 'assets/js/viewer.js', array(), WXPDF_VERSION );
}
add_action( 'init', 'wxpdf_register_assets' );

/**
 * Link „Einstellungen“ in der Plugin-Liste.
 */
function wxpdf_action_links( $links ) {
	$url = admin_url( 'options-general.php?page=wx-pdf-viewer' );
	array_unshift( $links, '<a href="' . esc_url( $url ) . '">' . esc_html__( 'Einstellungen', 'wx-pdf-viewer' ) . '</a>' );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'wxpdf_action_links' );

/**
 * Standardwerte bei Aktivierung anlegen.
 */
function wxpdf_activate() {
	if ( false === get_option( 'wxpdf_settings' ) ) {
		add_option( 'wxpdf_settings', wxpdf_defaults() );
	}
}
register_activation_hook( __FILE__, 'wxpdf_activate' );
