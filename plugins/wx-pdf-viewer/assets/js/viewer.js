/**
 * WX PDF Viewer – Frontend
 * Rendert PDFs mit dem mitgelieferten PDF.js (assets/pdfjs).
 */

const BASE = new URL('../pdfjs/', import.meta.url);
const CSS_UNITS = 96 / 72;
const MAX_AUTO_SCALE = 1.25;
const MIN_SCALE = 0.1;
const MAX_SCALE = 5;
const ZOOM_STEPS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5];
const MAX_CANVAS_PIXELS = 16777216; // iOS-Limit
const RENDER_CONCURRENCY = 2;
const THUMB_WIDTH = 112;

let pdfjsPromise = null;

function loadPdfjs() {
	if (!pdfjsPromise) {
		pdfjsPromise = import(new URL('pdf.min.js', BASE).href).then((lib) => {
			lib.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.js', BASE).href;
			return lib;
		});
	}
	return pdfjsPromise;
}

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const fmt = (str, ...args) => String(str || '').replace(/%(\d)\$s|%s/g, (m, i) => (i ? args[i - 1] : args[0]) ?? '');

class WxPdfViewer {
	constructor(root) {
		this.root = root;
		this.cfg = JSON.parse(root.dataset.wxpdf || '{}');
		this.t = this.cfg.i18n || {};

		const q = (sel) => root.querySelector(sel);
		this.viewport = q('.wxpdf-viewport');
		this.pagesEl = q('.wxpdf-pages');
		this.thumbsEl = q('.wxpdf-thumbs');
		this.pageInput = q('.wxpdf-page-input');
		this.pageCount = q('.wxpdf-page-count');
		this.zoomSelect = q('.wxpdf-zoom-select');
		this.zoomCustom = q('.wxpdf-zoom-custom');
		this.searchInput = q('.wxpdf-search-input');
		this.searchStatus = q('.wxpdf-search-status');
		this.statusText = q('.wxpdf-status-text');
		this.progress = q('.wxpdf-progress');
		this.btn = (name) => q(`[data-action="${name}"]`);

		this.pdf = null;
		this.pages = [];
		this.current = 1;
		this.zoomMode = this.cfg.zoom || 'auto';
		this.scale = 1;
		this.layoutVersion = 0;
		this.renderQueue = new Set();
		this.activeRenders = 0;
		this.thumbsBuilt = false;
		this.search = { query: '', hits: [], index: -1, texts: null, token: 0, pendingScroll: false };

		if (!this.cfg.textSelect) root.classList.add('no-textselect');
	}

	/* ------------------------------------------------------------ */
	/* Laden                                                         */
	/* ------------------------------------------------------------ */

	async init() {
		this.root.classList.add('is-loading');
		this.progress.classList.add('is-indeterminate');
		this.bindUI();

		try {
			this.lib = await loadPdfjs();
			const task = this.lib.getDocument({
				url: this.cfg.url,
				cMapUrl: new URL('cmaps/', BASE).href,
				cMapPacked: true,
				standardFontDataUrl: new URL('standard_fonts/', BASE).href,
				wasmUrl: new URL('wasm/', BASE).href,
				iccUrl: new URL('iccs/', BASE).href,
				isEvalSupported: false,
				enableXfa: false,
			});
			task.onProgress = ({ loaded, total }) => {
				if (total) {
					this.progress.classList.remove('is-indeterminate');
					this.progress.style.setProperty('--wxpdf-progress', `${Math.min(100, (loaded / total) * 100)}%`);
				}
			};
			task.onPassword = (update) => {
				const pw = window.prompt(this.t.password || 'Passwort:');
				if (pw === null) task.destroy();
				else update(pw);
			};
			this.pdf = await task.promise;
			await this.buildPages();
		} catch (err) {
			this.fail(err);
			return;
		}

		this.root.classList.remove('is-loading');
		this.root.classList.add('is-ready');

		this.scale = this.computeScale(this.zoomMode);
		this.applyLayout(false);
		this.goTo(this.cfg.page || 1);

		if (this.cfg.sidebar && this.thumbsEl && this.root.clientWidth > 720) this.toggleSidebar(true);

		new ResizeObserver(() => this.onResize()).observe(this.viewport);
		this.loadAllPageSizes();
	}

	fail(err) {
		console.error('[WX PDF Viewer]', err);
		this.root.classList.remove('is-loading');
		this.root.classList.add('is-error');
		const msg = this.t.error || 'Error';
		this.statusText.textContent = '';
		const strong = document.createElement('strong');
		strong.textContent = msg;
		const link = document.createElement('a');
		link.href = this.cfg.url;
		link.target = '_blank';
		link.rel = 'noopener';
		link.textContent = this.cfg.url.split('/').pop() || this.cfg.url;
		this.statusText.append(strong, document.createElement('br'), link);
	}

	async buildPages() {
		const first = await this.pdf.getPage(1);
		const vp = first.getViewport({ scale: 1 });
		const frag = document.createDocumentFragment();

		for (let n = 1; n <= this.pdf.numPages; n++) {
			const div = document.createElement('div');
			div.className = 'wxpdf-page';
			div.dataset.page = n;
			div.setAttribute('role', 'img');
			div.setAttribute('aria-label', fmt(this.t.pageLabel || 'Page %s', n));
			frag.appendChild(div);
			this.pages.push({
				n,
				div,
				w: vp.width,
				h: vp.height,
				pdfPage: n === 1 ? first : null,
				rendered: false,
				stale: false,
				rendering: false,
				task: null,
				textDivs: null,
				textItems: null,
				linksBuilt: false,
				thumb: null,
			});
		}
		this.pagesEl.appendChild(frag);
		this.pageCount.textContent = this.pdf.numPages;
		this.pageInput.setAttribute('aria-valuemax', this.pdf.numPages);
	}

	/** Lädt im Hintergrund die echten Seitengrößen (für gemischte Formate). */
	async loadAllPageSizes() {
		for (const p of this.pages) {
			if (p.n === 1) continue;
			try {
				p.pdfPage = p.pdfPage || (await this.pdf.getPage(p.n));
			} catch (e) {
				continue;
			}
			const vp = p.pdfPage.getViewport({ scale: 1 });
			if (Math.abs(vp.width - p.w) > 0.5 || Math.abs(vp.height - p.h) > 0.5) {
				const oldH = p.div.offsetHeight;
				p.w = vp.width;
				p.h = vp.height;
				this.sizePage(p);
				// Scrollposition stabil halten, wenn sich eine Seite oberhalb ändert.
				if (p.div.offsetTop < this.viewport.scrollTop) {
					this.viewport.scrollTop += p.div.offsetHeight - oldH;
				}
				if (p.thumb) this.sizeThumb(p);
				p.stale = p.rendered;
				this.scheduleUpdate();
			}
			if (p.n % 20 === 0) await new Promise((r) => setTimeout(r, 0));
		}
	}

	/* ------------------------------------------------------------ */
	/* Layout & Zoom                                                 */
	/* ------------------------------------------------------------ */

	pagePadding() {
		const cs = getComputedStyle(this.pagesEl);
		return { x: parseFloat(cs.paddingLeft) || 0, y: parseFloat(cs.paddingTop) || 0 };
	}

	isFixedZoom(mode = this.zoomMode) {
		return /^\d/.test(String(mode));
	}

	/** Skalierung für eine Seite. Bei „Automatisch/Seitenbreite/Ganze Seite“ wird jede Seite einzeln eingepasst. */
	computeScale(mode, p = this.pages[this.current - 1] || this.pages[0]) {
		if (this.isFixedZoom(mode)) return clamp(parseFloat(mode) / 100, MIN_SCALE, MAX_SCALE);

		if (!p) return 1;
		const pad = this.pagePadding();
		const availW = Math.max(100, this.viewport.clientWidth - pad.x * 2);
		const availH = Math.max(100, this.viewport.clientHeight - pad.y * 2);
		const pw = p.w * CSS_UNITS;
		const ph = p.h * CSS_UNITS;
		const widthScale = availW / pw;
		const fitScale = Math.min(widthScale, availH / ph);

		let s;
		if (mode === 'page-width') s = widthScale;
		else if (mode === 'page-fit') s = fitScale;
		else s = Math.min(MAX_AUTO_SCALE, pw > ph ? fitScale : widthScale);
		return clamp(s, MIN_SCALE, MAX_SCALE);
	}

	sizePage(p) {
		p.scale = this.isFixedZoom() ? this.scale : this.computeScale(this.zoomMode, p);
		const s = p.scale * CSS_UNITS;
		p.div.style.setProperty('--scale-factor', s);
		p.div.style.setProperty('--total-scale-factor', s);
		p.div.style.width = `${Math.floor(p.w * s)}px`;
		p.div.style.height = `${Math.floor(p.h * s)}px`;
	}

	/** Wendet this.scale an und hält dabei die Leseposition. */
	applyLayout(keepAnchor = true) {
		const anchor = keepAnchor ? this.getAnchor() : null;
		this.layoutVersion++;

		for (const p of this.pages) {
			this.sizePage(p);
			if (p.task) {
				p.task.cancel();
				p.task = null;
			}
			if (p.rendered) p.stale = true;
		}

		if (anchor) {
			const p = this.pages[anchor.n - 1];
			this.viewport.scrollTop = p.div.offsetTop + anchor.ratioY * p.div.offsetHeight - anchor.offset;
			const overflowX = this.viewport.scrollWidth - this.viewport.clientWidth;
			if (overflowX > 0) {
				this.viewport.scrollLeft = p.div.offsetWidth <= this.viewport.clientWidth
					? p.div.offsetLeft + p.div.offsetWidth / 2 - this.viewport.clientWidth / 2
					: anchor.ratioX * overflowX;
			}
		}

		this.updateZoomUI();
		this.scheduleUpdate();
	}

	getAnchor() {
		const p = this.pages[this.current - 1];
		if (!p) return null;
		const offset = this.viewport.clientHeight * 0.25;
		const y = this.viewport.scrollTop + offset - p.div.offsetTop;
		const maxX = this.viewport.scrollWidth - this.viewport.clientWidth;
		return {
			n: p.n,
			offset,
			ratioY: p.div.offsetHeight ? y / p.div.offsetHeight : 0,
			ratioX: maxX > 0 ? this.viewport.scrollLeft / maxX : 0.5,
		};
	}

	setZoom(mode) {
		const changedMode = String(mode) !== this.zoomMode;
		this.zoomMode = String(mode);
		const s = this.computeScale(this.zoomMode);
		if (!changedMode && Math.abs(s - this.scale) < 0.001) {
			this.updateZoomUI();
			return;
		}
		this.scale = s;
		this.applyLayout(true);
	}

	zoomStep(dir) {
		const cur = this.scale;
		let next;
		if (dir > 0) next = ZOOM_STEPS.find((z) => z > cur * 1.01) ?? MAX_SCALE;
		else next = [...ZOOM_STEPS].reverse().find((z) => z < cur * 0.99) ?? MIN_SCALE;
		this.setZoom(String(Math.round(next * 100)));
	}

	updateZoomUI() {
		if (!this.zoomSelect) return;
		const opt = [...this.zoomSelect.options].find((o) => o.value === this.zoomMode && o !== this.zoomCustom);
		if (opt) {
			this.zoomCustom.hidden = true;
			this.zoomSelect.value = this.zoomMode;
		} else {
			this.zoomCustom.hidden = false;
			this.zoomCustom.textContent = `${Math.round(this.scale * 100)} %`;
			this.zoomSelect.value = 'custom';
		}
		const zi = this.btn('zoom-in');
		const zo = this.btn('zoom-out');
		if (zi) zi.disabled = this.scale >= MAX_SCALE - 0.001;
		if (zo) zo.disabled = this.scale <= MIN_SCALE + 0.001;
	}

	onResize() {
		if (!this.pdf) return;
		clearTimeout(this.resizeTimer);
		this.resizeTimer = setTimeout(() => {
			if (this.isFixedZoom()) {
				this.scheduleUpdate();
				return;
			}
			const s = this.computeScale(this.zoomMode);
			if (Math.abs(s - this.scale) > 0.005) {
				this.scale = s;
				this.applyLayout(true);
			} else {
				this.scheduleUpdate();
			}
		}, 120);
	}

	/* ------------------------------------------------------------ */
	/* Sichtbarkeit & Rendering                                      */
	/* ------------------------------------------------------------ */

	scheduleUpdate() {
		if (this.updateRaf) return;
		this.updateRaf = requestAnimationFrame(() => {
			this.updateRaf = null;
			this.update();
		});
	}

	/** Erste Seite, deren Unterkante unterhalb von y liegt (binäre Suche). */
	findPageAt(y) {
		let lo = 0;
		let hi = this.pages.length - 1;
		while (lo < hi) {
			const mid = (lo + hi) >> 1;
			const d = this.pages[mid].div;
			if (d.offsetTop + d.offsetHeight < y) lo = mid + 1;
			else hi = mid;
		}
		return lo;
	}

	update() {
		if (!this.pages.length) return;
		const top = this.viewport.scrollTop;
		const h = this.viewport.clientHeight;
		const bottom = top + h;

		// Aktuelle Seite = größter sichtbarer Anteil
		let best = this.current;
		let bestArea = -1;
		const firstVisible = this.findPageAt(top);
		for (let i = firstVisible; i < this.pages.length; i++) {
			const d = this.pages[i].div;
			if (d.offsetTop > bottom) break;
			const visible = Math.min(bottom, d.offsetTop + d.offsetHeight) - Math.max(top, d.offsetTop);
			if (visible > bestArea + 1) {
				bestArea = visible;
				best = i + 1;
			}
		}
		// Am Ende des Dokuments immer die letzte Seite als aktuell markieren
		if (top + h >= this.viewport.scrollHeight - 2) best = Math.max(best, this.findPageAt(bottom - 1) + 1);
		this.setCurrent(best);

		// Render-Bereich: sichtbarer Bereich + je eine Bildschirmhöhe davor/danach
		const wantTop = top - h;
		const wantBottom = bottom + h;
		const keepTop = top - h * 4;
		const keepBottom = bottom + h * 4;
		const wanted = [];
		for (const p of this.pages) {
			const pTop = p.div.offsetTop;
			const pBottom = pTop + p.div.offsetHeight;
			if (pBottom >= wantTop && pTop <= wantBottom) {
				if (!p.rendered || p.stale) wanted.push(p);
			} else if ((pBottom < keepTop || pTop > keepBottom) && (p.rendered || p.rendering)) {
				this.releasePage(p);
			}
		}
		// Sichtbare Seiten zuerst
		const center = (top + bottom) / 2;
		wanted.sort((a, b) => Math.abs(a.div.offsetTop + a.div.offsetHeight / 2 - center) - Math.abs(b.div.offsetTop + b.div.offsetHeight / 2 - center));
		this.renderQueue = new Set(wanted);
		this.pump();
	}

	pump() {
		while (this.activeRenders < RENDER_CONCURRENCY && this.renderQueue.size) {
			const p = this.renderQueue.values().next().value;
			this.renderQueue.delete(p);
			if (p.rendering || (p.rendered && !p.stale)) continue;
			this.activeRenders++;
			this.renderPage(p).finally(() => {
				this.activeRenders--;
				this.pump();
			});
		}
	}

	releasePage(p) {
		p.gen = (p.gen || 0) + 1;
		if (p.task) {
			p.task.cancel();
			p.task = null;
		}
		p.div.querySelector('canvas')?.remove();
		p.div.querySelector('.textLayer')?.remove();
		p.div.classList.remove('is-rendered');
		p.rendered = false;
		p.stale = false;
		p.textDivs = null;
		p.pdfPage?.cleanup();
	}

	async renderPage(p) {
		p.rendering = true;
		const version = this.layoutVersion;
		const gen = (p.gen = (p.gen || 0) + 1);
		const outdated = () => version !== this.layoutVersion || gen !== p.gen;
		try {
			const page = (p.pdfPage = p.pdfPage || (await this.pdf.getPage(p.n)));
			if (outdated()) return;
			const viewport = page.getViewport({ scale: p.scale * CSS_UNITS });

			let outputScale = window.devicePixelRatio || 1;
			const pixels = viewport.width * viewport.height;
			if (pixels * outputScale * outputScale > MAX_CANVAS_PIXELS) {
				outputScale = Math.sqrt(MAX_CANVAS_PIXELS / pixels);
			}

			const canvas = document.createElement('canvas');
			canvas.width = Math.floor(viewport.width * outputScale);
			canvas.height = Math.floor(viewport.height * outputScale);
			const ctx = canvas.getContext('2d', { alpha: false });

			p.task = page.render({
				canvasContext: ctx,
				canvas,
				viewport,
				transform: outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null,
			});
			await p.task.promise;
			p.task = null;
			if (outdated()) return;

			// Text-Layer (Markieren, Kopieren, Suchtreffer)
			const textLayerDiv = document.createElement('div');
			textLayerDiv.className = 'textLayer';
			const textLayer = new this.lib.TextLayer({
				textContentSource: page.streamTextContent(),
				container: textLayerDiv,
				viewport,
			});
			await textLayer.render();
			if (outdated()) return;
			const end = document.createElement('div');
			end.className = 'endOfContent';
			textLayerDiv.appendChild(end);

			p.div.querySelector('canvas')?.remove();
			p.div.querySelector('.textLayer')?.remove();
			p.div.prepend(canvas);
			canvas.after(textLayerDiv);
			p.textDivs = textLayer.textDivs;
			p.textItems = textLayer.textContentItemsStr;

			if (!p.linksBuilt) await this.buildLinks(p, page);

			p.rendered = true;
			p.stale = false;
			p.div.classList.add('is-rendered');
			this.highlightPage(p);
			if (this.search.pendingScroll && this.search.hits[this.search.index]?.page === p.n) {
				this.scrollToCurrentHit();
			}
		} catch (err) {
			if (err?.name !== 'RenderingCancelledException') console.warn('[WX PDF Viewer]', err);
		} finally {
			p.rendering = false;
			if (version !== this.layoutVersion) this.scheduleUpdate();
		}
	}

	/** Klickbare Links (extern & intern), positioniert in Prozent – unabhängig vom Zoom. */
	async buildLinks(p, page) {
		p.linksBuilt = true;
		let annots;
		try {
			annots = await page.getAnnotations({ intent: 'display' });
		} catch (e) {
			return;
		}
		const links = annots.filter((a) => a.subtype === 'Link' && (a.url || a.dest));
		if (!links.length) return;

		const vp = page.getViewport({ scale: 1 });
		const layer = document.createElement('div');
		layer.className = 'wxpdf-links';
		for (const a of links) {
			const [x1, y1] = vp.convertToViewportPoint(a.rect[0], a.rect[1]);
			const [x2, y2] = vp.convertToViewportPoint(a.rect[2], a.rect[3]);
			const el = document.createElement('a');
			el.style.left = `${(Math.min(x1, x2) / vp.width) * 100}%`;
			el.style.top = `${(Math.min(y1, y2) / vp.height) * 100}%`;
			el.style.width = `${(Math.abs(x2 - x1) / vp.width) * 100}%`;
			el.style.height = `${(Math.abs(y2 - y1) / vp.height) * 100}%`;
			if (a.url) {
				el.href = a.url;
				el.target = '_blank';
				el.rel = 'noopener noreferrer nofollow';
				el.title = a.url;
			} else {
				el.href = '#';
				el.addEventListener('click', (e) => {
					e.preventDefault();
					this.goToDest(a.dest);
				});
			}
			layer.appendChild(el);
		}
		p.div.appendChild(layer);
	}

	async goToDest(dest) {
		try {
			const explicit = typeof dest === 'string' ? await this.pdf.getDestination(dest) : dest;
			if (!Array.isArray(explicit)) return;
			const ref = explicit[0];
			const index = ref && typeof ref === 'object' ? await this.pdf.getPageIndex(ref) : Number.isInteger(ref) ? ref : null;
			if (index !== null) this.goTo(index + 1);
		} catch (e) {
			/* ungültiges Ziel ignorieren */
		}
	}

	/* ------------------------------------------------------------ */
	/* Navigation                                                    */
	/* ------------------------------------------------------------ */

	goTo(n) {
		if (!this.pages.length) return;
		n = clamp(parseInt(n, 10) || 1, 1, this.pages.length);
		const p = this.pages[n - 1];
		this.viewport.scrollTop = p.div.offsetTop - Math.min(12, this.pagePadding().y);
		// Horizontal auf die Seite zentrieren (wichtig bei gemischten Hoch-/Querformaten)
		if (this.viewport.scrollWidth > this.viewport.clientWidth) {
			this.viewport.scrollLeft = p.div.offsetLeft + p.div.offsetWidth / 2 - this.viewport.clientWidth / 2;
		}
		this.setCurrent(n);
		this.scheduleUpdate();
	}

	setCurrent(n) {
		const changed = n !== this.current;
		this.current = n;
		const cp = this.pages[n - 1];
		if (changed && cp && !this.isFixedZoom() && cp.scale && Math.abs(cp.scale - this.scale) > 0.001) {
			this.scale = cp.scale;
			this.updateZoomUI();
		}
		if (document.activeElement !== this.pageInput) this.pageInput.value = n;
		const prev = this.btn('prev');
		const next = this.btn('next');
		if (prev) prev.disabled = n <= 1;
		if (next) next.disabled = n >= this.pages.length;
		if (changed || !this.thumbActiveSet) this.updateThumbActive();
	}

	/* ------------------------------------------------------------ */
	/* Seitenleiste / Miniaturen                                     */
	/* ------------------------------------------------------------ */

	toggleSidebar(force) {
		if (!this.thumbsEl || !this.pdf) return;
		const open = typeof force === 'boolean' ? force : !this.root.classList.contains('sidebar-open');
		this.root.classList.toggle('sidebar-open', open);
		this.btn('sidebar')?.setAttribute('aria-pressed', String(open));
		if (open) {
			this.buildThumbs();
			this.updateThumbActive(true);
		}
		// Bei Zoom „auto“/„Seitenbreite“ nach der Animation neu einpassen
		setTimeout(() => this.onResize(), 260);
	}

	buildThumbs() {
		if (this.thumbsBuilt) return;
		this.thumbsBuilt = true;
		const frag = document.createDocumentFragment();
		this.thumbObserver = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					if (e.isIntersecting) {
						const p = this.pages[e.target.dataset.page - 1];
						this.thumbObserver.unobserve(e.target);
						this.queueThumb(p);
					}
				}
			},
			{ root: this.thumbsEl, rootMargin: '300px 0px' }
		);
		for (const p of this.pages) {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'wxpdf-thumb';
			btn.dataset.page = p.n;
			btn.setAttribute('aria-label', fmt(this.t.pageLabel || 'Page %s', p.n));
			const frame = document.createElement('span');
			frame.className = 'wxpdf-thumb-frame';
			const label = document.createElement('span');
			label.textContent = p.n;
			btn.append(frame, label);
			btn.addEventListener('click', () => {
				this.goTo(p.n);
				if (this.root.clientWidth <= 600) this.toggleSidebar(false);
			});
			p.thumb = { btn, frame, done: false };
			this.sizeThumb(p);
			frag.appendChild(btn);
			this.thumbObserver.observe(btn);
		}
		this.thumbsEl.appendChild(frag);
	}

	sizeThumb(p) {
		p.thumb.frame.style.height = `${Math.round((THUMB_WIDTH * p.h) / p.w)}px`;
	}

	queueThumb(p) {
		this.thumbChain = (this.thumbChain || Promise.resolve()).then(() => this.renderThumb(p));
	}

	async renderThumb(p) {
		if (p.thumb.done) return;
		try {
			const page = (p.pdfPage = p.pdfPage || (await this.pdf.getPage(p.n)));
			const vp1 = page.getViewport({ scale: 1 });
			const dpr = Math.min(2, window.devicePixelRatio || 1);
			const viewport = page.getViewport({ scale: (THUMB_WIDTH * dpr) / vp1.width });
			const canvas = document.createElement('canvas');
			canvas.width = Math.floor(viewport.width);
			canvas.height = Math.floor(viewport.height);
			await page.render({ canvasContext: canvas.getContext('2d', { alpha: false }), canvas, viewport }).promise;
			p.thumb.frame.style.height = '';
			p.thumb.frame.appendChild(canvas);
			p.thumb.done = true;
		} catch (e) {
			/* Miniatur überspringen */
		}
	}

	updateThumbActive(force = false) {
		if (!this.thumbsBuilt) return;
		this.thumbActiveSet = true;
		const active = this.thumbsEl.querySelector('.wxpdf-thumb.is-active');
		active?.classList.remove('is-active');
		active?.removeAttribute('aria-current');
		const p = this.pages[this.current - 1];
		if (!p?.thumb) return;
		p.thumb.btn.classList.add('is-active');
		p.thumb.btn.setAttribute('aria-current', 'page');
		if (!this.root.classList.contains('sidebar-open') && !force) return;
		// Nur die Seitenleiste scrollen (nicht die ganze Website)
		const el = p.thumb.btn;
		const st = this.thumbsEl.scrollTop;
		const h = this.thumbsEl.clientHeight;
		if (el.offsetTop < st + 10 || el.offsetTop + el.offsetHeight > st + h - 10) {
			this.thumbsEl.scrollTop = el.offsetTop - h / 2 + el.offsetHeight / 2;
		}
	}

	/* ------------------------------------------------------------ */
	/* Suche                                                         */
	/* ------------------------------------------------------------ */

	async ensureTexts(token) {
		if (this.search.texts) return this.search.texts;
		const texts = [];
		for (const p of this.pages) {
			if (token !== this.search.token) return null;
			try {
				const page = (p.pdfPage = p.pdfPage || (await this.pdf.getPage(p.n)));
				const tc = await page.getTextContent();
				texts.push(tc.items.map((i) => (i.str || '').toLocaleLowerCase()));
			} catch (e) {
				texts.push([]);
			}
			if (p.n % 10 === 0 && this.searchStatus) this.searchStatus.textContent = `${Math.round((p.n / this.pages.length) * 100)} %`;
		}
		this.search.texts = texts;
		return texts;
	}

	async runSearch(raw) {
		const query = raw.trim().toLocaleLowerCase();
		const token = ++this.search.token;
		this.search.query = query;
		this.search.hits = [];
		this.search.index = -1;
		this.pages.forEach((p) => this.highlightPage(p));
		if (!query) {
			this.searchStatus.textContent = '';
			return;
		}
		this.searchStatus.textContent = '…';
		const texts = await this.ensureTexts(token);
		if (!texts || token !== this.search.token) return;

		const hits = [];
		texts.forEach((items, pi) => {
			items.forEach((str, ii) => {
				if (str.includes(query)) hits.push({ page: pi + 1, item: ii });
			});
		});
		this.search.hits = hits;
		if (!hits.length) {
			this.searchStatus.textContent = this.t.noResults || '0';
			return;
		}
		const start = hits.findIndex((h) => h.page >= this.current);
		this.showHit(start < 0 ? 0 : start);
	}

	showHit(i) {
		const hits = this.search.hits;
		if (!hits.length) return;
		this.search.index = (i + hits.length) % hits.length;
		const hit = hits[this.search.index];
		this.searchStatus.textContent = fmt(this.t.results || '%1$s / %2$s', this.search.index + 1, hits.length);
		this.pages.forEach((p) => this.highlightPage(p));
		const p = this.pages[hit.page - 1];
		if (p.rendered && p.textDivs) {
			this.scrollToCurrentHit();
		} else {
			this.search.pendingScroll = true;
			this.goTo(hit.page);
		}
	}

	scrollToCurrentHit() {
		this.search.pendingScroll = false;
		const hit = this.search.hits[this.search.index];
		const p = hit && this.pages[hit.page - 1];
		const div = p?.textDivs?.[hit.item];
		if (!div) return;
		const vr = this.viewport.getBoundingClientRect();
		const r = div.getBoundingClientRect();
		const targetTop = this.viewport.scrollTop + (r.top - vr.top) - this.viewport.clientHeight / 3;
		const targetLeft = this.viewport.scrollLeft + (r.left - vr.left) - this.viewport.clientWidth / 3;
		this.viewport.scrollTop = targetTop;
		if (this.viewport.scrollWidth > this.viewport.clientWidth) this.viewport.scrollLeft = targetLeft;
		this.scheduleUpdate();
	}

	highlightPage(p) {
		if (!p.textDivs) return;
		// Vorherige Markierungen zurücksetzen
		if (p.marked) {
			for (const idx of p.marked) {
				const d = p.textDivs[idx];
				if (d) d.textContent = p.textItems[idx];
			}
		}
		p.marked = null;
		const { query, hits, index } = this.search;
		if (!query || !hits.length) return;

		const current = hits[index];
		const marked = [];
		for (const h of hits) {
			if (h.page !== p.n) continue;
			const div = p.textDivs[h.item];
			const text = p.textItems[h.item];
			if (!div || text == null) continue;
			const lower = text.toLocaleLowerCase();
			const isCurrent = current && current.page === h.page && current.item === h.item;
			div.textContent = '';
			let pos = 0;
			let at;
			while ((at = lower.indexOf(query, pos)) !== -1) {
				if (at > pos) div.append(text.slice(pos, at));
				const mark = document.createElement('mark');
				mark.className = isCurrent ? 'wxpdf-hit is-current' : 'wxpdf-hit';
				mark.textContent = text.slice(at, at + query.length);
				div.append(mark);
				pos = at + query.length;
			}
			if (pos < text.length) div.append(text.slice(pos));
			marked.push(h.item);
		}
		p.marked = marked;
	}

	/* ------------------------------------------------------------ */
	/* Vollbild                                                      */
	/* ------------------------------------------------------------ */

	toggleFullscreen() {
		const r = this.root;
		const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
		if (fsEl === r) {
			(document.exitFullscreen || document.webkitExitFullscreen).call(document);
			return;
		}
		if (r.classList.contains('is-max')) {
			this.setMax(false);
			return;
		}
		const req = r.requestFullscreen || r.webkitRequestFullscreen;
		if (req) {
			Promise.resolve(req.call(r)).catch(() => this.setMax(true));
		} else {
			this.setMax(true); // z. B. iPhone: Fallback „maximiert“
		}
	}

	setMax(on) {
		this.root.classList.toggle('is-max', on);
		document.documentElement.classList.toggle('wxpdf-lock', on);
		this.btn('fullscreen')?.setAttribute('aria-pressed', String(on));
	}

	/* ------------------------------------------------------------ */
	/* Events                                                        */
	/* ------------------------------------------------------------ */

	bindUI() {
		const r = this.root;

		r.addEventListener('click', (e) => {
			const b = e.target.closest('[data-action]');
			if (!b || !r.contains(b) || !this.pdf) return;
			switch (b.dataset.action) {
				case 'prev': this.goTo(this.current - 1); break;
				case 'next': this.goTo(this.current + 1); break;
				case 'zoom-in': this.zoomStep(1); break;
				case 'zoom-out': this.zoomStep(-1); break;
				case 'sidebar': this.toggleSidebar(); break;
				case 'fullscreen': this.toggleFullscreen(); break;
			}
		});

		this.viewport.addEventListener('scroll', () => this.scheduleUpdate(), { passive: true });

		this.pageInput.addEventListener('keydown', (e) => {
			if (e.key === 'Enter') {
				this.goTo(this.pageInput.value);
				this.pageInput.select();
			}
		});
		this.pageInput.addEventListener('change', () => this.goTo(this.pageInput.value));
		this.pageInput.addEventListener('focus', () => this.pageInput.select());
		this.pageInput.addEventListener('blur', () => (this.pageInput.value = this.current));

		this.zoomSelect?.addEventListener('change', () => {
			if (this.zoomSelect.value !== 'custom' && this.pdf) this.setZoom(this.zoomSelect.value);
		});

		// Strg/⌘ + Mausrad bzw. Trackpad-Pinch = Zoom
		let wheelTarget = null;
		this.viewport.addEventListener(
			'wheel',
			(e) => {
				if (!(e.ctrlKey || e.metaKey) || !this.pdf) return;
				e.preventDefault();
				wheelTarget = clamp((wheelTarget ?? this.scale) * Math.exp(-e.deltaY / 250), MIN_SCALE, MAX_SCALE);
				clearTimeout(this.wheelTimer);
				this.wheelTimer = setTimeout(() => {
					this.setZoom(String(Math.round(wheelTarget * 100)));
					wheelTarget = null;
				}, 60);
			},
			{ passive: false }
		);

		if (this.searchInput) {
			let t;
			this.searchInput.addEventListener('input', () => {
				clearTimeout(t);
				t = setTimeout(() => this.pdf && this.runSearch(this.searchInput.value), 300);
			});
			this.searchInput.addEventListener('keydown', (e) => {
				if (e.key === 'Enter') {
					e.preventDefault();
					clearTimeout(t);
					const q = this.searchInput.value.trim().toLocaleLowerCase();
					if (q !== this.search.query) this.runSearch(this.searchInput.value);
					else this.showHit(this.search.index + (e.shiftKey ? -1 : 1));
				} else if (e.key === 'Escape') {
					this.searchInput.value = '';
					this.runSearch('');
					this.viewport.focus({ preventScroll: true });
				}
			});
		}

		r.addEventListener('keydown', (e) => {
			if (!this.pdf) return;
			const tag = e.target.tagName;
			const inField = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
			const mod = e.ctrlKey || e.metaKey;

			if (mod && e.key.toLowerCase() === 'f' && this.searchInput) {
				e.preventDefault();
				this.searchInput.focus();
				this.searchInput.select();
				return;
			}
			if (e.key === 'Escape' && r.classList.contains('is-max')) {
				this.setMax(false);
				return;
			}
			if (inField) return;

			const noHScroll = this.viewport.scrollWidth <= this.viewport.clientWidth;
			switch (e.key) {
				case '+':
				case '=':
					e.preventDefault();
					this.zoomStep(1);
					break;
				case '-':
				case '_':
					e.preventDefault();
					this.zoomStep(-1);
					break;
				case '0':
					if (mod) {
						e.preventDefault();
						this.setZoom('auto');
					}
					break;
				case 'ArrowRight':
				case 'ArrowLeft':
					if (noHScroll) {
						e.preventDefault();
						this.goTo(this.current + (e.key === 'ArrowRight' ? 1 : -1));
					}
					break;
				case 'Home':
					e.preventDefault();
					this.goTo(1);
					break;
				case 'End':
					e.preventDefault();
					this.goTo(this.pages.length);
					break;
			}
		});

		const onFs = () => {
			const on = (document.fullscreenElement || document.webkitFullscreenElement) === r;
			this.btn('fullscreen')?.setAttribute('aria-pressed', String(on));
		};
		document.addEventListener('fullscreenchange', onFs);
		document.addEventListener('webkitfullscreenchange', onFs);

		// Text-Layer: Auswahl über Zeilenenden hinweg flüssiger machen
		r.addEventListener('pointerdown', (e) => {
			const tl = e.target.closest?.('.textLayer');
			if (tl) tl.classList.add('selecting');
		});
		document.addEventListener('pointerup', () => r.querySelectorAll('.textLayer.selecting').forEach((el) => el.classList.remove('selecting')));
	}
}

/* ---------------------------------------------------------------- */
/* Start: Viewer erst initialisieren, wenn sie in die Nähe kommen    */
/* ---------------------------------------------------------------- */

function boot() {
	const roots = document.querySelectorAll('.wxpdf[data-wxpdf]:not([data-wxpdf-init])');
	if (!roots.length) return;

	const start = (el) => {
		if (el.dataset.wxpdfInit) return;
		el.dataset.wxpdfInit = '1';
		new WxPdfViewer(el).init();
	};

	if (!('IntersectionObserver' in window)) {
		roots.forEach(start);
		return;
	}
	const io = new IntersectionObserver(
		(entries) => {
			for (const e of entries) {
				if (e.isIntersecting) {
					io.unobserve(e.target);
					start(e.target);
				}
			}
		},
		{ rootMargin: '600px 0px' }
	);
	roots.forEach((el) => io.observe(el));
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
