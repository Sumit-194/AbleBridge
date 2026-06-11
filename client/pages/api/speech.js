import * as googleTTS from 'google-tts-api';

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const text = req.body.text || req.query.text;
    
    if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: 'Missing or invalid text parameter' });
    }

    // Generate base64 audio string from Google TTS
    const base64Audio = await googleTTS.getAudioBase64(text.substring(0, 200), {
        lang: 'en',
        slow: false,
        host: 'https://translate.google.com',
    });

    // Provide the raw audio data instantly so the frontend can play it as a Data URI
    res.status(200).json({ audioData: `data:audio/mp3;base64,${base64Audio}` });
    
  } catch (error) {
    console.error('Local TTS API Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
