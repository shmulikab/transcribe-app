module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).end('Method Not Allowed');
    return;
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: { message: 'מפתח API לא מוגדר בשרת' } });
    return;
  }

  try {
    // קריאת הגוף כ-stream
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    const body = Buffer.concat(chunks);

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': req.headers['content-type'],
      },
      body,
    });

    const text = await response.text();
    res.status(response.status)
      .setHeader('Content-Type', 'application/json')
      .send(text);
  } catch (err) {
    res.status(500).json({ error: { message: err.message } });
  }
};

module.exports.config = {
  api: { bodyParser: false },
};
