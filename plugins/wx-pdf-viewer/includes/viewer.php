<?php
/**
 * Ausgabe des Viewers und Shortcode [pdf_viewer].
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Shortcode-Attribute:
 * url, id, height, theme (auto|light|dark), accent (#hex, leer = vom Theme), zoom (auto|page-width|page-fit|25–400),
 * page, title, download, open, search, thumbnails, sidebar, textselect, fullscreen (yes|no)
 */
function wxpdf_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'url'        => '',
			'id'         => 0,
			'height'     => null,
			'theme'      => null,
			'accent'     => null,
			'zoom'       => null,
			'page'       => 1,
			'title'      => '',
			'download'   => null,
			'open'       => null,
			'search'     => null,
			'thumbnails' => null,
			'sidebar'    => null,
			'textselect' => null,
			'fullscreen' => null,
		),
		$atts,
		'pdf_viewer'
	);
	return wxpdf_render_viewer( $atts );
}
add_shortcode( 'pdf_viewer', 'wxpdf_shortcode' );

/**
 * Erzeugt das HTML für einen Viewer. Nicht gesetzte Werte (null) kommen aus den Einstellungen.
 */
function wxpdf_render_viewer( array $args ) {
	$s = wxpdf_get_settings();

	// Quelle bestimmen.
	$url = '';
	$id  = absint( $args['id'] ?? 0 );
	if ( $id && 'application/pdf' === get_post_mime_type( $id ) ) {
		$url = wp_get_attachment_url( $id );
	}
	if ( ! $url && ! empty( $args['url'] ) ) {
		$url = (string) $args['url'];
	}
	$url = esc_url_raw( $url, array( 'http', 'https' ) );

	if ( ! $url ) {
		if ( current_user_can( 'edit_posts' ) ) {
			return '<p class="wxpdf-notice">' . esc_html__( 'PDF-Viewer: Keine gültige PDF-Datei angegeben.', 'wx-pdf-viewer' ) . '</p>';
		}
		return '';
	}

	$pick = function ( $key ) use ( $args, $s ) {
		return ( isset( $args[ $key ] ) && '' !== $args[ $key ] && null !== $args[ $key ] ) ? $args[ $key ] : $s[ $key ];
	};

	$height = wxpdf_sanitize_height( $pick( 'height' ), $s['height'] );
	$theme  = wxpdf_sanitize_theme( $pick( 'theme' ), $s['theme'] );
	$zoom   = wxpdf_sanitize_zoom( $pick( 'zoom' ), $s['zoom'] );
	// Akzentfarbe nur setzen, wenn eine eigene gewählt ist – sonst greift die des Themes (siehe viewer.css).
	$accent = sanitize_hex_color( (string) $pick( 'accent' ) );
	$page   = max( 1, absint( $args['page'] ?? 1 ) );
	$title  = sanitize_text_field( $args['title'] ?? '' );

	$f = array();
	foreach ( array( 'download', 'open', 'search', 'thumbnails', 'sidebar', 'textselect', 'fullscreen' ) as $key ) {
		$f[ $key ] = wxpdf_to_bool( $pick( $key ) );
	}

	wp_enqueue_style( 'wxpdf-viewer' );
	wp_enqueue_script_module( 'wxpdf-viewer' );

	$config = array(
		'url'        => $url,
		'page'       => $page,
		'zoom'       => $zoom,
		'textSelect' => $f['textselect'],
		'sidebar'    => $f['thumbnails'] && $f['sidebar'],
		'i18n'       => array(
			'loading'   => __( 'Dokument wird geladen …', 'wx-pdf-viewer' ),
			'error'     => __( 'Das PDF konnte nicht geladen werden.', 'wx-pdf-viewer' ),
			'password'  => __( 'Dieses PDF ist passwortgeschützt. Bitte Passwort eingeben:', 'wx-pdf-viewer' ),
			'noResults' => __( 'Keine Treffer', 'wx-pdf-viewer' ),
			/* translators: 1: aktueller Treffer, 2: Anzahl Treffer */
			'results'   => __( '%1$s / %2$s', 'wx-pdf-viewer' ),
			/* translators: %s: Seitenzahl */
			'pageLabel' => __( 'Seite %s', 'wx-pdf-viewer' ),
		),
	);

	$style = '--wxpdf-height:' . $height . ';' . ( $accent ? '--wxpdf-accent-custom:' . $accent . ';' : '' );

	ob_start();
	?>
	<div class="wxpdf" data-theme="<?php echo esc_attr( $theme ); ?>" style="<?php echo esc_attr( $style ); ?>" data-wxpdf="<?php echo esc_attr( wp_json_encode( $config ) ); ?>"<?php echo $title ? ' aria-label="' . esc_attr( $title ) . '"' : ''; ?>>
		<?php if ( $title ) : ?>
			<div class="wxpdf-title"><?php echo wxpdf_icon( 'file' ); // phpcs:ignore WordPress.Security.EscapeOutput ?><span><?php echo esc_html( $title ); ?></span></div>
		<?php endif; ?>

		<div class="wxpdf-toolbar" role="toolbar">
			<div class="wxpdf-group">
				<?php if ( $f['thumbnails'] ) : ?>
					<?php echo wxpdf_button( 'sidebar', 'sidebar', __( 'Seitenübersicht', 'wx-pdf-viewer' ) ); // phpcs:ignore ?>
					<span class="wxpdf-sep" aria-hidden="true"></span>
				<?php endif; ?>
				<?php echo wxpdf_button( 'prev', 'up', __( 'Vorherige Seite', 'wx-pdf-viewer' ) ); // phpcs:ignore ?>
				<span class="wxpdf-pagenav">
					<input class="wxpdf-page-input" type="text" inputmode="numeric" value="1" aria-label="<?php esc_attr_e( 'Seitenzahl', 'wx-pdf-viewer' ); ?>">
					<span class="wxpdf-page-sep">/</span>
					<span class="wxpdf-page-count">–</span>
				</span>
				<?php echo wxpdf_button( 'next', 'down', __( 'Nächste Seite', 'wx-pdf-viewer' ) ); // phpcs:ignore ?>
			</div>

			<div class="wxpdf-group wxpdf-group-zoom">
				<?php echo wxpdf_button( 'zoom-out', 'minus', __( 'Verkleinern', 'wx-pdf-viewer' ) ); // phpcs:ignore ?>
				<select class="wxpdf-zoom-select" aria-label="<?php esc_attr_e( 'Zoom', 'wx-pdf-viewer' ); ?>">
					<?php foreach ( wxpdf_zoom_options() as $value => $label ) : ?>
						<option value="<?php echo esc_attr( $value ); ?>"><?php echo esc_html( $label ); ?></option>
					<?php endforeach; ?>
					<option value="custom" class="wxpdf-zoom-custom" hidden></option>
				</select>
				<?php echo wxpdf_button( 'zoom-in', 'plus', __( 'Vergrößern', 'wx-pdf-viewer' ) ); // phpcs:ignore ?>
			</div>

			<div class="wxpdf-group wxpdf-group-end">
				<?php if ( $f['search'] ) : ?>
					<div class="wxpdf-search">
						<?php echo wxpdf_icon( 'search' ); // phpcs:ignore ?>
						<input class="wxpdf-search-input" type="search" placeholder="<?php esc_attr_e( 'Suchen …', 'wx-pdf-viewer' ); ?>" aria-label="<?php esc_attr_e( 'Im Dokument suchen', 'wx-pdf-viewer' ); ?>">
						<span class="wxpdf-search-status" aria-live="polite"></span>
					</div>
				<?php endif; ?>
				<?php if ( $f['open'] ) : ?>
					<a class="wxpdf-btn" href="<?php echo esc_url( $url ); ?>" target="_blank" rel="noopener" title="<?php esc_attr_e( 'In neuem Tab öffnen', 'wx-pdf-viewer' ); ?>" aria-label="<?php esc_attr_e( 'In neuem Tab öffnen', 'wx-pdf-viewer' ); ?>"><?php echo wxpdf_icon( 'external' ); // phpcs:ignore ?></a>
				<?php endif; ?>
				<?php if ( $f['download'] ) : ?>
					<a class="wxpdf-btn" href="<?php echo esc_url( $url ); ?>" download title="<?php esc_attr_e( 'Herunterladen', 'wx-pdf-viewer' ); ?>" aria-label="<?php esc_attr_e( 'Herunterladen', 'wx-pdf-viewer' ); ?>"><?php echo wxpdf_icon( 'download' ); // phpcs:ignore ?></a>
				<?php endif; ?>
				<?php if ( $f['fullscreen'] ) : ?>
					<?php echo wxpdf_button( 'fullscreen', 'expand', __( 'Vollbild', 'wx-pdf-viewer' ) ); // phpcs:ignore ?>
				<?php endif; ?>
			</div>
			<div class="wxpdf-progress" aria-hidden="true"><span></span></div>
		</div>

		<div class="wxpdf-body">
			<?php if ( $f['thumbnails'] ) : ?>
				<aside class="wxpdf-sidebar" aria-label="<?php esc_attr_e( 'Seitenübersicht', 'wx-pdf-viewer' ); ?>"><div class="wxpdf-thumbs"></div></aside>
			<?php endif; ?>
			<div class="wxpdf-viewport" tabindex="0">
				<div class="wxpdf-pages"></div>
				<div class="wxpdf-status"><span class="wxpdf-spinner" aria-hidden="true"></span><span class="wxpdf-status-text"><?php esc_html_e( 'Dokument wird geladen …', 'wx-pdf-viewer' ); ?></span></div>
			</div>
		</div>
		<noscript><p class="wxpdf-noscript"><a href="<?php echo esc_url( $url ); ?>"><?php esc_html_e( 'PDF öffnen', 'wx-pdf-viewer' ); ?></a></p></noscript>
	</div>
	<?php
	return trim( ob_get_clean() );
}

function wxpdf_button( $action, $icon, $label ) {
	return sprintf(
		'<button type="button" class="wxpdf-btn" data-action="%1$s" title="%2$s" aria-label="%2$s">%3$s</button>',
		esc_attr( $action ),
		esc_attr( $label ),
		wxpdf_icon( $icon )
	);
}

/**
 * Schlichte Linien-Icons (24×24, stroke = currentColor).
 */
function wxpdf_icon( $name ) {
	$paths = array(
		'sidebar'  => '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/>',
		'up'       => '<path d="m6 15 6-6 6 6"/>',
		'down'     => '<path d="m6 9 6 6 6-6"/>',
		'minus'    => '<path d="M5 12h14"/>',
		'plus'     => '<path d="M12 5v14M5 12h14"/>',
		'search'   => '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
		'external' => '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4"/>',
		'download' => '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
		'expand'   => '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
		'file'     => '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
	);
	if ( ! isset( $paths[ $name ] ) ) {
		return '';
	}
	return '<svg class="wxpdf-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . $paths[ $name ] . '</svg>';
}
