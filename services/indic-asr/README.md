# Ecoli Indic ASR Microservice

Self-hosted speech-to-text worker powering **22–25 South Asian languages** (Urdu, Hindi, Sindhi, Punjabi, Bengali, Tamil, Telugu, Gujarati, Marathi, and more) using AI4Bharat's **IndicConformer-600M-Multilingual** or **Indic-Transcribe**.

## Quick Start

1. Accept the model license on Hugging Face (`ai4bharat/indic-conformer-600m-multilingual` or `bodhan-ai/indic-transcribe-core`) and set `HF_TOKEN`.
2. Install dependencies (ensure `ffmpeg` is on PATH for browser WebM audio):

```bash
pip install -r requirements.txt
```

3. Start the server on port `8001`:

```bash
set HF_TOKEN=hf_your_token_here
python server.py
```

4. Connect Ecoli Next.js in `.env.local`:

```env
INDIC_ASR_URL=http://localhost:8001
```

Ecoli's `/api/speech/health` and `/api/speech/transcribe` automatically detect the running worker and switch from Browser Live Speech to IndicConformer ONNX with zero code changes.
