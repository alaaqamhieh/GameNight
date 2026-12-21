// Hands the Google Maps key that is saved in Vercel (GOOGLE_MAPS_KEY) to this site's own pages,
// so Street Scout can use Google Street View without anyone pasting a key into the lineup editor.
// The Maps JavaScript API runs in the browser, so the page needs the key either way; this only
// answers requests that come from this site's own pages. The key's value is never logged.
module.exports = (req, res) => {
  const host = String(req.headers.host || '').toLowerCase();
  const from = String(req.headers.origin || req.headers.referer || '');
  let fromHost = '';
  try { fromHost = new URL(from).host.toLowerCase(); } catch { fromHost = ''; }
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (!host || fromHost !== host) { res.statusCode = 403; res.setHeader('Content-Type', 'application/json'); res.end('{"key":""}'); return; }
  const key = String(process.env.GOOGLE_MAPS_KEY || '').trim();
  res.statusCode = 200; res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ key }));
};
