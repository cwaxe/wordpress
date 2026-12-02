<?php
/**
 * Gutenberg-Block „PDF-Viewer“ (ohne Build-Schritt).
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function wxpdf_register_block() {
	wp_register_script(
		'wxpdf-block-editor',
		WXPDF_URL . 'assets/js/block.js',
		array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n' ),
		WXPDF_VERSION,
		true
	);
	wp_add_inline_script(
		'wxpdf-block-editor',
		'window.WXPDF_DEFAULTS = ' . wp_json_encode( wxpdf_get_settings() ) . ';',
		'before'
	);
	wp_register_style( 'wxpdf-block-editor', WXPDF_URL . 'assets/css/editor.css', array(), WXPDF_VERSION );

	$bool = array( 'type' => 'boolean' );
	$str  = array( 'type' => 'string' );

	register_block_type(
		'wx/pdf-viewer',
		array(
			'api_version'     => 3,
			'title'           => __( 'PDF-Viewer', 'wx-pdf-viewer' ),
			'category'        => 'media',
			'icon'            => 'pdf',
			'description'     => __( 'Zeigt ein PDF in einem schönen Viewer an.', 'wx-pdf-viewer' ),
			'keywords'        => array( 'pdf', 'dokument', 'viewer', 'embed' ),
			'editor_script'   => 'wxpdf-block-editor',
			'editor_style'    => 'wxpdf-block-editor',
			'supports'        => array(
				'align'   => array( 'wide', 'full' ),
				'html'    => false,
				'spacing' => array( 'margin' => true ),
			),
			'attributes'      => array(
				'id'         => array( 'type' => 'number' ),
				'url'        => $str,
				'fileName'   => $str,
				'title'      => $str,
				'height'     => $str,
				'theme'      => $str,
				'accent'     => $str,
				'zoom'       => $str,
				'page'       => array( 'type' => 'number' ),
				'download'   => $bool,
				'open'       => $bool,
				'search'     => $bool,
				'thumbnails' => $bool,
				'sidebar'    => $bool,
				'textselect' => $bool,
				'fullscreen' => $bool,
			),
			'render_callback' => 'wxpdf_render_block',
		)
	);
}
add_action( 'init', 'wxpdf_register_block', 20 );

function wxpdf_render_block( $attributes ) {
	$args = array(
		'id'    => $attributes['id'] ?? 0,
		'url'   => $attributes['url'] ?? '',
		'page'  => $attributes['page'] ?? 1,
		'title' => $attributes['title'] ?? '',
	);
	foreach ( array( 'height', 'theme', 'accent', 'zoom', 'download', 'open', 'search', 'thumbnails', 'sidebar', 'textselect', 'fullscreen' ) as $key ) {
		$args[ $key ] = array_key_exists( $key, $attributes ) ? $attributes[ $key ] : null;
	}
	$html = wxpdf_render_viewer( $args );
	if ( '' === $html ) {
		return '';
	}
	$wrapper = get_block_wrapper_attributes( array( 'class' => 'wxpdf-block' ) );
	return '<div ' . $wrapper . '>' . $html . '</div>';
}
