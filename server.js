require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Serve the frontend
app.use(express.static(path.join(__dirname, 'public')));

// ─── CAPTIONS (Anthropic Claude) ─────────────────────────────────────────────
app.post('/api/captions', async (req, res) => {
  const { topic, tone, platforms } = req.body;

  if (!topic || !platforms || !platforms.length) {
    return res.status(400).json({ error: 'Missing topic or platforms.' });
  }

  const details = {
    fb: 'Facebook (conversational, 1-3 paragraphs, 1-3 hashtags)',
    ig: 'Instagram (engaging opener, emojis, 10-15 hashtags)',
    th: 'Threads (short and punchy, max 300 chars, 1-5 hashtags)'
  };

  const prompt = `You are a social media expert. Generate unique captions for these platforms based on this topic.
Topic: ${topic}
Tone: ${tone || 'Casual'}
Platforms: ${platforms.map(p => details[p]).filter(Boolean).join('; ')}
Return ONLY valid JSON, no markdown, no explanation:
{${platforms.map(p => `"${p}":"caption here"`).join(',')}}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    if (data.error) return res.status(500).json({ error: data.error.message });

    const text = data.content.map(b => b.text || '').join('');
    const captions = JSON.parse(text.replace(/```json|```/g, '').trim());
    res.json({ captions });
  } catch (err) {
    console.error('Captions error:', err);
    res.status(500).json({ error: 'Failed to generate captions. Please try again.' });
  }
});

// ─── IMAGE GENERATION (OpenAI DALL·E) ────────────────────────────────────────
app.post('/api/generate-image', async (req, res) => {
  const { prompt, style, ratio, mood } = req.body;

  if (!prompt) return res.status(400).json({ error: 'Missing image prompt.' });

  // Map ratio to DALL·E size
  const sizeMap = {
    '1:1':  '1024x1024',
    '4:5':  '1024x1024',
    '16:9': '1792x1024',
    '9:16': '1024x1792'
  };
  const size = sizeMap[ratio] || '1024x1024';

  const fullPrompt = `${style || 'Photorealistic'} style, ${mood || 'Bright'} mood and lighting: ${prompt}. High quality, social media ready, professional photography.`;

  try {
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'dall-e-3',
        prompt: fullPrompt,
        n: 1,
        size,
        response_format: 'url'
      })
    });

    const data = await response.json();
    if (data.error) return res.status(500).json({ error: data.error.message });

    const imageUrl = data.data[0].url;
    res.json({ imageUrl, prompt: fullPrompt });
  } catch (err) {
    console.error('Image gen error:', err);
    res.status(500).json({ error: 'Failed to generate image. Please try again.' });
  }
});

// Fallback: serve index.html for any unknown route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Pawsty server running on http://localhost:${PORT}`);
});
