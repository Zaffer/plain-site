// view.js: two switches for the reader, on any site.
//
//   light / dark   sets the content of <meta name="color-scheme">. One attribute.
//   style / plain  style is the page as made. Plain removes all author styling:
//                  stylesheets, <style>, style="", presentational attributes,
//                  and tags that exist only for looks. What is left is the HTML
//                  and the browser's defaults: the raw page, easy for a person
//                  or an agent to read.
//
// Load it in <head>, after the color-scheme meta, so the choice applies before
// the page draws. The switches are a <form id="switches" hidden> with radios
// named scheme and view; this script shows the form. With script off, the
// form stays hidden and the page is as made.
//
// Choices are kept in localStorage, so they hold on each page of the site.
// Plain only removes. To go back to style, the page reloads.
// This script writes no style.

{ // A block, so these names do not leak into the page's other scripts.
  const saved = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

  const scheme = saved('scheme');
  const view = saved('view') ?? 'style';

  let meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'color-scheme';
    meta.content = 'light dark';
    document.head.append(meta);
  }
  if (scheme) meta.content = scheme;

  // Plain: what to remove.
  const SHEETS = 'style, link[rel~="stylesheet" i]';
  const TAGS = 'font, basefont, center, big, tt, strike, nobr, marquee, blink, spacer';
  const ATTRS = ['style', 'bgcolor', 'background', 'text', 'link', 'vlink', 'alink',
    'color', 'face', 'align', 'valign', 'border', 'bordercolor', 'cellpadding',
    'cellspacing', 'frame', 'rules', 'noshade', 'nowrap', 'clear', 'hspace', 'vspace',
    'marginwidth', 'marginheight', 'leftmargin', 'topmargin'];
  // width, height and size only go where they are looks (not on img, iframe or input).
  const SIZED = 'table, tr, td, th, col, colgroup, hr, pre';

  const strip = () => {
    for (const el of document.querySelectorAll(SHEETS)) el.remove();
    for (const el of document.querySelectorAll(TAGS)) el.replaceWith(...el.childNodes);
    for (const a of ATTRS) for (const el of document.querySelectorAll(`[${a}]`)) el.removeAttribute(a);
    for (const el of document.querySelectorAll(SIZED)) {
      for (const a of ['width', 'height', 'size']) el.removeAttribute(a);
    }
    document.adoptedStyleSheets = [];
  };

  if (view === 'plain') {
    strip();
    // Catch what the parser, or a later script, adds.
    new MutationObserver(strip).observe(document.documentElement, {
      subtree: true, childList: true, attributes: true, attributeFilter: ATTRS,
    });
  }

  addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('switches');
    if (!form) return;
    form.elements.scheme.value = scheme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    form.elements.view.value = view;
    form.hidden = false;
    form.addEventListener('change', ({ target: { name, value } }) => {
      save(name, value);
      if (name === 'scheme') meta.content = value;
      if (name === 'view') location.reload();
    });
  });
}
