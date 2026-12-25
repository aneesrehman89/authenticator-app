// Web3Forms rejects server-side submissions on the free plan, so the browser
// posts to Web3Forms itself and asks here for the access key. Web3Forms access
// keys are public by design.
module.exports = function handler(req, res) {
  const key = process.env.WEB3FORMS_KEY;
  if (!key) {
    return res.status(500).json({ error: 'WEB3FORMS_KEY is not set' });
  }
  return res.status(200).json({ accessKey: key });
};
