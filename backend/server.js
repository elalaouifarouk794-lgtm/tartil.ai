/**
 * Secure Backend Proxy for Quranic Speech Recognition
 * Connects frontend audio chunks to:
 *   Option A: Groq / OpenAI Whisper Large-v3 (Fastest real-time Arabic ASR)
 *   Option B: Hugging Face Inference API running `tarteel-ai/whisper-base-ar-quran`
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*' }));

app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio chunk provided' });
    }

    // Option 1: Hugging Face Specialized Quran Whisper Model (tarteel-ai/whisper-base-ar-quran)
    if (process.env.HF_API_TOKEN) {
      const hfRes = await fetch(
        'https://api-inference.huggingface.co/models/tarteel-ai/whisper-base-ar-quran',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.HF_API_TOKEN}`,
            'Content-Type': 'audio/webm'
          },
          body: req.file.buffer
        }
      );
      const hfData = await hfRes.json();
      return res.json({ text: hfData.text || '' });
    }

    // Option 2: Groq / OpenAI Whisper Large-v3 with Quranic vocabulary prompt biasing
    const apiKey = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
    const endpoint = process.env.GROQ_API_KEY
      ? 'https://api.groq.com/openai/v1/audio/transcriptions'
      : 'https://api.openai.com/v1/audio/transcriptions';
    const model = process.env.GROQ_API_KEY ? 'whisper-large-v3' : 'whisper-1';

    if (!apiKey) {
      return res.status(500).json({ error: 'Server ASR API key not configured in .env' });
    }

    const formData = new FormData();
    const blob = new Blob([req.file.buffer], { type: req.file.mimetype || 'audio/webm' });
    formData.append('file', blob, 'recitation.webm');
    formData.append('model', model);
    formData.append('language', 'ar');
    // Prompt conditioning biases Whisper toward classical Quranic Arabic orthography
    formData.append('prompt', 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ تلاوة القرآن الكريم برواية حفص عن عاصم');

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: formData
    });

    const data = await upstream.json();
    res.json({ text: data.text || '' });
  } catch (err) {
    console.error('Transcription proxy error:', err);
    res.status(500).json({ error: 'Transcription failed' });
  }
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => console.log(`Quran AI ASR Proxy running on port ${PORT}`));
