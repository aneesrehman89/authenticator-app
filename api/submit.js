const { Readable } = require('stream');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const key = process.env.WEB3FORMS_KEY;
  if (!key) {
    return res.status(500).json({ success: false, error: 'Server misconfigured' });
  }

  // On Vercel Node runtime, req.body is only parsed automatically for JSON,
  // so we forward the raw request body stream to Web3Forms.
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const rawBody = Buffer.concat(chunks);

  const contentType = req.headers['content-type'] || '';

  // If JSON, convert to FormData
  let bodyToSend;
  if (contentType.includes('application/json')) {
    const json = JSON.parse(rawBody.toString());
    const fd = new FormData();
    for (const [k, v] of Object.entries(json)) fd.append(k, v);
    fd.append('access_key', key);
    bodyToSend = fd;
  } else {
    // multipart/form-data — append access_key by rebuilding
    // Simplest: parse boundary and inject field
    const boundary = contentType.split('boundary=')[1];
    const injected =
      Buffer.from(
        `--${boundary}\r\nContent-Disposition: form-data; name="access_key"\r\n\r\n${key}\r\n`
      );
    const finalBody = Buffer.concat([
      rawBody,
      Buffer.from('\r\n'),
      injected,
      Buffer.from(`--${boundary}--\r\n`)
    ]);
    bodyToSend = finalBody;
  }

  const upstream = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: contentType.includes('json')
      ? { 'Content-Type': 'application/json' }
      : { 'Content-Type': contentType },
    body: bodyToSend
  });

  const data = await upstream.json();
  return res.status(upstream.status).json(data);
};