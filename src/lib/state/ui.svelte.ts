/*
 * Small cross-component requests that are not data. The header heart sets
 * `showSaved`; the listing sees it, turns on its "Saved" filter, and clears it.
 * (A query string would not work: prerendered pages cannot read one.)
 */
export const ui = $state({ showSaved: false });
