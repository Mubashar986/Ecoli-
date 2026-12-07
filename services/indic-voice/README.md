# Ecoli Unified Indic Voice Worker (IndicConformer ASR + Indic Parler-TTS)

Hosts **both** AI4Bharat models on a single GPU (~5 GB VRAM in FP16 — fits on a free Google Colab T4 or Modal L4):
- **ASR (`/transcribe` + `/ws/transcribe/{lang}`):** `ai4bharat/indic-conformer-600m-multilingual` (22 languages, CTC + RNNT)
- **Expressive TTS (`/tts`):** `ai4bharat/indic-parler-tts` (21 languages, 69 named speakers, dynamic emotion captions)

## Free Google Colab T4 Quickstart (2 Minutes)
1. Open a Colab notebook with **Runtime → Change runtime type → T4 GPU**.
2. Accept model terms on Hugging Face for both models and set your `HF_TOKEN`.
3. Install & run:
```bash
!pip install -q -r requirements.txt
!HF_TOKEN=hf_xxx uvicorn server:app --host 0.0.0.0 --port 8001 &
!npx -y cloudflared tunnel --url http://localhost:8001
```
4. Copy the generated `https://*.trycloudflare.com` URL into Ecoli's `.env.local`:
```env
INDIC_VOICE_URL=https://your-url.trycloudflare.com
```

> **No GPU right now?** Ecoli automatically uses built-in **Microsoft Edge Neural TTS** (`/api/speech/tts`) for instant ~250ms neural voices across English, Urdu, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, and Nepali with zero GPU and zero API keys!
