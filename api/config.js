// Web3Forms rejects server-side submissions on the free plan, so the browser
// posts to Web3Forms itself and asks here for the access key. Web3Forms access
// keys are public by design.
module.exports = function handler(req, res) {
  const key = process.env.WEB3FORMS_KEY;
  if (!key) {
    return res.status(500).json({ error: 'WEB3FORMS_KEY is not set' });
  }

  // Vercel adds these headers to each request; they are absent when run locally.
  const h = req.headers;
  const country = h['x-vercel-ip-country'];
  const location = [
    decodeURIComponent(h['x-vercel-ip-city'] || ''),
    h['x-vercel-ip-country-region'],
    country && new Intl.DisplayNames(['en'], { type: 'region' }).of(country)
  ].filter(Boolean).join(', ');

  // The answer differs per visitor, so it must not be cached
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    accessKey: key,
    ip: (h['x-forwarded-for'] || '').split(',')[0].trim(),
    location
  });
};
