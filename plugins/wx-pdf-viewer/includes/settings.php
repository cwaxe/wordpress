<?php
/**
 * Einstellungen: Standardwerte, Bereinigung und Admin-Seite.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function wxpdf_defaults() {
	return array(
		'height'     => '80vh',
		'theme'      => 'auto',
		'accent'     => '', // leer = Akzentfarbe des Themes
		'zoom'       => 'auto',
		'download'   => 1,
		'open'       => 1,
		'search'     => 1,
		'thumbnails' => 1,
		'sidebar'    => 0,
		'textselect' => 1,
		'fullscreen' => 1,
	);
}

function wxpdf_get_settings() {
	$saved = get_option( 'wxpdf_settings', array() );
	return wp_parse_args( is_array( $saved ) ? $saved : array(), wxpdf_defaults() );
}

/* ---------- Hilfsfunktionen zur Bereinigung (auch für Shortcode/Block) ---------- */

function wxpdf_sanitize_height( $value, $fallback = '80vh' ) {
	$value = strtolower( trim( (string) $value ) );
	if ( preg_match( '/^\d+(\.\d+)?$/', $value ) ) {
		return $value . 'px';
	}
	if ( preg_match( '/^\d+(\.\d+)?(px|vh|svh|dvh|em|rem|%)$/', $value ) ) {
		return $value;
	}
	return $fallback;
}

function wxpdf_sanitize_zoom( $value, $fallback = 'auto' ) {
	$value = strtolower( trim( (string) $value ) );
	if ( in_array( $value, array( 'auto', 'page-width', 'page-fit' ), true ) ) {
		return $value;
	}
	$num = (int) rtrim( $value, '%' );
	if ( $num >= 25 && $num <= 400 ) {
		return (string) $num;
	}
	return $fallback;
}

function wxpdf_sanitize_theme( $value, $fallback = 'auto' ) {
	return in_array( $value, array( 'auto', 'light', 'dark' ), true ) ? $value : $fallback;
}

function wxpdf_to_bool( $value ) {
	if ( is_bool( $value ) ) {
		return $value;
	}
	return in_array( strtolower( trim( (string) $value ) ), array( '1', 'yes', 'ja', 'true', 'on' ), true );
}

function wxpdf_sanitize_settings( $input ) {
	$d   = wxpdf_defaults();
	$out = array();

	$out['height'] = wxpdf_sanitize_height( $input['height'] ?? '', $d['height'] );
	$out['theme']  = wxpdf_sanitize_theme( $input['theme'] ?? '', $d['theme'] );
	$out['zoom']   = wxpdf_sanitize_zoom( $input['zoom'] ?? '', $d['zoom'] );
	$accent        = sanitize_hex_color( $input['accent'] ?? '' );
	$out['accent'] = $accent ? $accent : ''; // leer = vom Theme

	foreach ( array( 'download', 'open', 'search', 'thumbnails', 'sidebar', 'textselect', 'fullscreen' ) as $key ) {
		$out[ $key ] = empty( $input[ $key ] ) ? 0 : 1;
	}
	return $out;
}

/* ---------- Admin-Seite ---------- */

function wxpdf_admin_menu() {
	add_options_page(
		__( 'PDF-Viewer', 'wx-pdf-viewer' ),
		__( 'PDF-Viewer', 'wx-pdf-viewer' ),
		'manage_options',
		'wx-pdf-viewer',
		'wxpdf_settings_page'
	);
}
add_action( 'admin_menu', 'wxpdf_admin_menu' );

function wxpdf_admin_init() {
	register_setting(
		'wxpdf_settings_group',
		'wxpdf_settings',
		array(
			'type'              => 'array',
			'sanitize_callback' => 'wxpdf_sanitize_settings',
			'default'           => wxpdf_defaults(),
		)
	);
}
add_action( 'admin_init', 'wxpdf_admin_init' );

function wxpdf_admin_assets( $hook ) {
	if ( 'settings_page_wx-pdf-viewer' !== $hook ) {
		return;
	}
	wp_enqueue_style( 'wp-color-picker' );
	wp_enqueue_script( 'wp-color-picker' );
	wp_add_inline_script( 'wp-color-picker', 'jQuery(function($){$(".wxpdf-color").wpColorPicker();});' );
}
add_action( 'admin_enqueue_scripts', 'wxpdf_admin_assets' );

function wxpdf_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$s    = wxpdf_get_settings();
	$name = 'wxpdf_settings';

	$checkbox = function ( $key, $label ) use ( $s, $name ) {
		printf(
			'<label style="display:block;margin:4px 0"><input type="checkbox" name="%1$s[%2$s]" value="1" %3$s> %4$s</label>',
			esc_attr( $name ),
			esc_attr( $key ),
			checked( 1, (int) $s[ $key ], false ),
			esc_html( $label )
		);
	};
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'WX PDF Viewer', 'wx-pdf-viewer' ); ?></h1>
		<p><?php esc_html_e( 'Diese Werte gelten als Standard für alle Viewer. Im Block bzw. im Shortcode kannst du sie pro Dokument überschreiben.', 'wx-pdf-viewer' ); ?></p>

		<form method="post" action="options.php">
			<?php settings_fields( 'wxpdf_settings_group' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="wxpdf-height"><?php esc_html_e( 'Höhe', 'wx-pdf-viewer' ); ?></label></th>
					<td>
						<input id="wxpdf-height" type="text" class="regular-text" name="<?php echo esc_attr( $name ); ?>[height]" value="<?php echo esc_attr( $s['height'] ); ?>">
						<p class="description"><?php esc_html_e( 'z. B. 80vh, 700px oder 100%', 'wx-pdf-viewer' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="wxpdf-theme"><?php esc_html_e( 'Farbschema', 'wx-pdf-viewer' ); ?></label></th>
					<td>
						<select id="wxpdf-theme" name="<?php echo esc_attr( $name ); ?>[theme]">
							<option value="auto" <?php selected( $s['theme'], 'auto' ); ?>><?php esc_html_e( 'Automatisch (System)', 'wx-pdf-viewer' ); ?></option>
							<option value="light" <?php selected( $s['theme'], 'light' ); ?>><?php esc_html_e( 'Hell', 'wx-pdf-viewer' ); ?></option>
							<option value="dark" <?php selected( $s['theme'], 'dark' ); ?>><?php esc_html_e( 'Dunkel', 'wx-pdf-viewer' ); ?></option>
						</select>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="wxpdf-accent"><?php esc_html_e( 'Akzentfarbe', 'wx-pdf-viewer' ); ?></label></th>
					<td><input id="wxpdf-accent" type="text" class="wxpdf-color" name="<?php echo esc_attr( $name ); ?>[accent]" value="<?php echo esc_attr( $s['accent'] ); ?>" data-default-color="">
						<p class="description"><?php esc_html_e( 'Leer lassen, um die Akzentfarbe des Themes zu übernehmen. Nur ausfüllen, wenn der Viewer eine eigene Farbe haben soll.', 'wx-pdf-viewer' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="wxpdf-zoom"><?php esc_html_e( 'Standard-Zoom', 'wx-pdf-viewer' ); ?></label></th>
					<td>
						<select id="wxpdf-zoom" name="<?php echo esc_attr( $name ); ?>[zoom]">
							<?php foreach ( wxpdf_zoom_options() as $value => $label ) : ?>
								<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $s['zoom'], (string) $value ); ?>><?php echo esc_html( $label ); ?></option>
							<?php endforeach; ?>
						</select>
					</td>
				</tr>
				<tr>
					<th scope="row"><?php esc_html_e( 'Funktionen', 'wx-pdf-viewer' ); ?></th>
					<td>
						<?php
						$checkbox( 'download', __( 'Download-Button anzeigen', 'wx-pdf-viewer' ) );
						$checkbox( 'open', __( '„In neuem Tab öffnen“ anzeigen', 'wx-pdf-viewer' ) );
						$checkbox( 'fullscreen', __( 'Vollbild-Button anzeigen', 'wx-pdf-viewer' ) );
						$checkbox( 'search', __( 'Suche im Dokument anzeigen', 'wx-pdf-viewer' ) );
						$checkbox( 'thumbnails', __( 'Seitenleiste mit Miniaturansichten anbieten', 'wx-pdf-viewer' ) );
						$checkbox( 'sidebar', __( 'Seitenleiste beim Laden geöffnet (auf großen Bildschirmen)', 'wx-pdf-viewer' ) );
						$checkbox( 'textselect', __( 'Text markieren und kopieren erlauben', 'wx-pdf-viewer' ) );
						?>
					</td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>

		<h2><?php esc_html_e( 'Verwendung', 'wx-pdf-viewer' ); ?></h2>
		<p><?php esc_html_e( 'Im Block-Editor: Block „PDF-Viewer“ einfügen und eine PDF aus der Mediathek wählen.', 'wx-pdf-viewer' ); ?></p>
		<p><?php esc_html_e( 'Per Shortcode:', 'wx-pdf-viewer' ); ?></p>
		<pre style="background:#fff;padding:12px;border:1px solid #dcdcde;max-width:820px;white-space:pre-wrap">[pdf_viewer url="https://example.com/datei.pdf"]
[pdf_viewer id="123" height="600px" zoom="page-width" page="3"]
[pdf_viewer url="/wp-content/uploads/katalog.pdf" theme="dark" accent="#e11d48" download="no" search="no" title="Katalog 2026"]</pre>
	</div>
	<?php
}

function wxpdf_zoom_options() {
	return array(
		'auto'       => __( 'Automatisch', 'wx-pdf-viewer' ),
		'page-width' => __( 'Seitenbreite', 'wx-pdf-viewer' ),
		'page-fit'   => __( 'Ganze Seite', 'wx-pdf-viewer' ),
		'50'         => '50 %',
		'75'         => '75 %',
		'100'        => '100 %',
		'125'        => '125 %',
		'150'        => '150 %',
		'200'        => '200 %',
		'300'        => '300 %',
	);
}
