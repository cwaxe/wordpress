( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var be = wp.blockEditor;
	var c = wp.components;
	var D = window.WXPDF_DEFAULTS || {};

	function pdfIcon() {
		return el( 'svg', { viewBox: '0 0 24 24', width: 40, height: 40, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
			el( 'path', { d: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z' } ),
			el( 'path', { d: 'M14 3v5h5' } ),
			el( 'path', { d: 'M8.5 13.5h7M8.5 17h5' } )
		);
	}

	function boolAttr( props, key, label ) {
		var value = props.attributes[ key ];
		if ( typeof value !== 'boolean' ) {
			value = !! Number( D[ key ] );
		}
		return el( c.ToggleControl, {
			label: label,
			checked: value,
			__nextHasNoMarginBottom: true,
			onChange: function ( v ) {
				var a = {};
				a[ key ] = v;
				props.setAttributes( a );
			}
		} );
	}

	wp.blocks.registerBlockType( 'wx/pdf-viewer', {
		edit: function ( props ) {
			var a = props.attributes;
			var set = props.setAttributes;
			var blockProps = be.useBlockProps( { className: 'wxpdf-editor' } );

			var onSelect = function ( media ) {
				if ( ! media || ! media.url ) {
					return;
				}
				set( {
					id: media.id,
					url: media.url,
					fileName: media.filename || media.title || media.url.split( '/' ).pop()
				} );
			};

			var picker = function ( label, variant ) {
				return el( be.MediaUploadCheck, null,
					el( be.MediaUpload, {
						onSelect: onSelect,
						allowedTypes: [ 'application/pdf' ],
						value: a.id,
						render: function ( o ) {
							return el( c.Button, { variant: variant || 'primary', onClick: o.open }, label );
						}
					} )
				);
			};

			var inspector = el( be.InspectorControls, null,
				el( c.PanelBody, { title: __( 'Dokument', 'wx-pdf-viewer' ) },
					el( c.TextControl, {
						label: __( 'PDF-URL', 'wx-pdf-viewer' ),
						help: __( 'Alternativ eine externe URL (der Server muss CORS erlauben).', 'wx-pdf-viewer' ),
						value: a.url || '',
						__nextHasNoMarginBottom: true,
						onChange: function ( v ) { set( { url: v, id: undefined, fileName: v.split( '/' ).pop() } ); }
					} ),
					el( 'div', { style: { height: 12 } } ),
					el( c.TextControl, {
						label: __( 'Titel (optional)', 'wx-pdf-viewer' ),
						value: a.title || '',
						__nextHasNoMarginBottom: true,
						onChange: function ( v ) { set( { title: v } ); }
					} ),
					el( 'div', { style: { height: 12 } } ),
					el( c.TextControl, {
						label: __( 'Startseite', 'wx-pdf-viewer' ),
						type: 'number',
						min: 1,
						value: a.page || 1,
						__nextHasNoMarginBottom: true,
						onChange: function ( v ) { set( { page: Math.max( 1, parseInt( v, 10 ) || 1 ) } ); }
					} )
				),
				el( c.PanelBody, { title: __( 'Darstellung', 'wx-pdf-viewer' ) },
					el( c.TextControl, {
						label: __( 'Höhe', 'wx-pdf-viewer' ),
						help: __( 'z. B. 80vh oder 700px. Leer = Standard', 'wx-pdf-viewer' ) + ' (' + D.height + ')',
						value: a.height || '',
						__nextHasNoMarginBottom: true,
						onChange: function ( v ) { set( { height: v || undefined } ); }
					} ),
					el( 'div', { style: { height: 12 } } ),
					el( c.SelectControl, {
						label: __( 'Farbschema', 'wx-pdf-viewer' ),
						value: a.theme || '',
						__nextHasNoMarginBottom: true,
						options: [
							{ label: __( 'Standard', 'wx-pdf-viewer' ), value: '' },
							{ label: __( 'Automatisch (System)', 'wx-pdf-viewer' ), value: 'auto' },
							{ label: __( 'Hell', 'wx-pdf-viewer' ), value: 'light' },
							{ label: __( 'Dunkel', 'wx-pdf-viewer' ), value: 'dark' }
						],
						onChange: function ( v ) { set( { theme: v || undefined } ); }
					} ),
					el( 'div', { style: { height: 12 } } ),
					el( c.SelectControl, {
						label: __( 'Zoom', 'wx-pdf-viewer' ),
						value: a.zoom || '',
						__nextHasNoMarginBottom: true,
						options: [
							{ label: __( 'Standard', 'wx-pdf-viewer' ), value: '' },
							{ label: __( 'Automatisch', 'wx-pdf-viewer' ), value: 'auto' },
							{ label: __( 'Seitenbreite', 'wx-pdf-viewer' ), value: 'page-width' },
							{ label: __( 'Ganze Seite', 'wx-pdf-viewer' ), value: 'page-fit' },
							{ label: '50 %', value: '50' },
							{ label: '75 %', value: '75' },
							{ label: '100 %', value: '100' },
							{ label: '125 %', value: '125' },
							{ label: '150 %', value: '150' },
							{ label: '200 %', value: '200' }
						],
						onChange: function ( v ) { set( { zoom: v || undefined } ); }
					} ),
					el( 'p', { style: { margin: '16px 0 4px' } }, __( 'Akzentfarbe', 'wx-pdf-viewer' ) ),
					el( 'p', { className: 'components-base-control__help', style: { margin: '0 0 8px' } },
						__( 'Leer = Farbe des Themes', 'wx-pdf-viewer' ) ),
					el( c.ColorPalette, {
						colors: [
							{ name: 'Blau', color: '#2563eb' },
							{ name: 'Indigo', color: '#4f46e5' },
							{ name: 'Violett', color: '#7c3aed' },
							{ name: 'Rose', color: '#e11d48' },
							{ name: 'Orange', color: '#ea580c' },
							{ name: 'Grün', color: '#059669' },
							{ name: 'Schiefer', color: '#334155' }
						],
						value: a.accent || D.accent || undefined,
						clearable: true,
						onChange: function ( v ) { set( { accent: v || undefined } ); }
					} )
				),
				el( c.PanelBody, { title: __( 'Funktionen', 'wx-pdf-viewer' ), initialOpen: false },
					boolAttr( props, 'download', __( 'Download-Button', 'wx-pdf-viewer' ) ),
					boolAttr( props, 'open', __( 'In neuem Tab öffnen', 'wx-pdf-viewer' ) ),
					boolAttr( props, 'fullscreen', __( 'Vollbild-Button', 'wx-pdf-viewer' ) ),
					boolAttr( props, 'search', __( 'Suche', 'wx-pdf-viewer' ) ),
					boolAttr( props, 'thumbnails', __( 'Seitenübersicht', 'wx-pdf-viewer' ) ),
					boolAttr( props, 'sidebar', __( 'Seitenübersicht anfangs geöffnet', 'wx-pdf-viewer' ) ),
					boolAttr( props, 'textselect', __( 'Text markierbar', 'wx-pdf-viewer' ) )
				)
			);

			if ( ! a.url && ! a.id ) {
				return el( Fragment, null, inspector,
					el( 'div', blockProps,
						el( c.Placeholder, {
							icon: pdfIcon(),
							label: __( 'PDF-Viewer', 'wx-pdf-viewer' ),
							instructions: __( 'Wähle eine PDF aus der Mediathek oder lade eine neue hoch.', 'wx-pdf-viewer' )
						}, picker( __( 'PDF auswählen', 'wx-pdf-viewer' ) ) )
					)
				);
			}

			var height = a.height || D.height || '80vh';
			return el( Fragment, null, inspector,
				el( be.BlockControls, null,
					el( c.ToolbarGroup, null,
						el( be.MediaUploadCheck, null,
							el( be.MediaUpload, {
								onSelect: onSelect,
								allowedTypes: [ 'application/pdf' ],
								value: a.id,
								render: function ( o ) {
									return el( c.ToolbarButton, { onClick: o.open }, __( 'Ersetzen', 'wx-pdf-viewer' ) );
								}
							} )
						)
					)
				),
				el( 'div', blockProps,
					el( 'div', {
						className: 'wxpdf-editor-preview',
						style: { minHeight: 'min(' + height + ', 420px)', '--wxpdf-accent-custom': a.accent || D.accent || undefined }
					},
						el( 'div', { className: 'wxpdf-editor-icon' }, pdfIcon() ),
						el( 'div', { className: 'wxpdf-editor-name' }, a.title || a.fileName || a.url ),
						el( 'div', { className: 'wxpdf-editor-meta' }, __( 'PDF-Viewer · Höhe', 'wx-pdf-viewer' ) + ' ' + height ),
						el( 'div', { className: 'wxpdf-editor-actions' },
							picker( __( 'Andere PDF wählen', 'wx-pdf-viewer' ), 'secondary' ),
							el( c.Button, { variant: 'tertiary', href: a.url, target: '_blank' }, __( 'Vorschau', 'wx-pdf-viewer' ) )
						)
					)
				)
			);
		},
		save: function () {
			return null;
		}
	} );
} )( window.wp );
