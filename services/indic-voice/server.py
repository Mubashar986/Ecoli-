"""
Ecoli Unified Indic Voice Microservice (ASR + Expressive TTS)
Hosts BOTH:
  1. ASR: ai4bharat/indic-conformer-600m-multilingual (or bodhan-ai/indic-transcribe-core)
  2. TTS: ai4bharat/indic-parler-tts (21 languages, 69 named speakers, emotion captions)

Run on a free Google Colab T4 / Kaggle T4 / Modal L4 GPU (needs ~5GB VRAM total in fp16),
then set INDIC_VOICE_URL=https://your-tunnel-url in Ecoli's .env.local.
"""

import io
import os
import subprocess
import tempfile
from typing import Optional

import numpy as np
import soundfile as sf
import torch
import torchaudio
from fastapi import FastAPI, File, Form, HTTPException, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from transformers import AutoModel, AutoTokenizer

ASR_MODEL_ID = os.getenv("INDIC_ASR_MODEL", "ai4bharat/indic-conformer-600m-multilingual")
TTS_MODEL_ID = os.getenv("INDIC_TTS_MODEL", "ai4bharat/indic-parler-tts")
ENABLE_PARLER_TTS = os.getenv("ENABLE_PARLER_TTS", "true").lower() == "true"
HF_TOKEN = os.getenv("HF_TOKEN") or None
TARGET_SR = 16000
DEVICE = "cuda:0" if torch.cuda.is_available() else "cpu"

app = FastAPI(title="Ecoli Unified Indic Voice Worker (ASR + Parler-TTS)", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_asr_model = None
_tts_model = None
_tts_tokenizer = None
_tts_desc_tokenizer = None


def get_asr():
    global _asr_model
    if _asr_model is None:
        _asr_model = AutoModel.from_pretrained(
            ASR_MODEL_ID,
            trust_remote_code=True,
            token=HF_TOKEN,
        )
        if torch.cuda.is_available():
            _asr_model = _asr_model.to(DEVICE)
    return _asr_model


def get_tts():
    global _tts_model, _tts_tokenizer, _tts_desc_tokenizer
    if _tts_model is None:
        from parler_tts import ParlerTTSForConditionalGeneration

        dtype = torch.float16 if torch.cuda.is_available() else torch.float32
        _tts_model = ParlerTTSForConditionalGeneration.from_pretrained(
            TTS_MODEL_ID,
            token=HF_TOKEN,
            torch_dtype=dtype,
            attn_implementation="sdpa",
        ).to(DEVICE)
        _tts_tokenizer = AutoTokenizer.from_pretrained(TTS_MODEL_ID, token=HF_TOKEN)
        _tts_desc_tokenizer = AutoTokenizer.from_pretrained(
            _tts_model.config.text_encoder._name_or_path, token=HF_TOKEN
        )
    return _tts_model, _tts_tokenizer, _tts_desc_tokenizer


def load_audio_16k_mono(raw_bytes: bytes, suffix: str = ".webm") -> torch.Tensor:
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp_in:
        tmp_in.write(raw_bytes)
        in_path = tmp_in.name

    wav_path = f"{in_path}.wav"
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-i", in_path, "-ac", "1", "-ar", str(TARGET_SR), wav_path],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        wav, sr = torchaudio.load(wav_path)
    except Exception:
        wav, sr = torchaudio.load(in_path)
    finally:
        for p in (in_path, wav_path):
            if os.path.exists(p):
                try:
                    os.remove(p)
                except OSError:
                    pass

    if wav.shape[0] > 1:
        wav = torch.mean(wav, dim=0, keepdim=True)
    if sr != TARGET_SR:
        wav = torchaudio.transforms.Resample(orig_freq=sr, new_freq=TARGET_SR)(wav)
    return wav


class TtsRequest(BaseModel):
    text: str
    lang: str = "en"
    speaker: str = "Divya"
    emotion: str = "warm_teacher"
    description: Optional[str] = None


@app.get("/health")
def health():
    return {
        "ok": True,
        "device": DEVICE,
        "cuda": torch.cuda.is_available(),
        "asr_model": ASR_MODEL_ID,
        "tts_model": TTS_MODEL_ID,
        "tts_loaded": ENABLE_PARLER_TTS and torch.cuda.is_available(),
    }


@app.post("/transcribe")
async def transcribe(
    file: UploadFile = File(...),
    lang: str = Form("hi"),
    decoding: str = Form("rnnt"),
):
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Empty audio upload")

    mode = "ctc" if decoding == "ctc" else "rnnt"
    suffix = os.path.splitext(file.filename or "clip.webm")[1] or ".webm"

    try:
        wav = load_audio_16k_mono(raw, suffix=suffix)
        model = get_asr()
        text = model(wav, lang, mode)
        return {
            "text": str(text).strip(),
            "language": lang,
            "decoding": mode,
            "model": ASR_MODEL_ID,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"ASR failed: {exc}") from exc


@app.post("/tts")
async def synthesize_tts(req: TtsRequest):
    if not ENABLE_PARLER_TTS:
        raise HTTPException(status_code=503, detail="Parler-TTS disabled on this worker")
    text = req.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text required")

    caption = req.description or (
        f"{req.speaker} speaks warmly and clearly at a natural pace. "
        "The recording is very clear audio with no background noise."
    )

    try:
        model, tok, desc_tok = get_tts()
        desc_ids = desc_tok(caption, return_tensors="pt").to(DEVICE)
        prompt_ids = tok(text, return_tensors="pt").to(DEVICE)

        with torch.inference_mode():
            generation = model.generate(
                input_ids=desc_ids.input_ids,
                attention_mask=desc_ids.attention_mask,
                prompt_input_ids=prompt_ids.input_ids,
                prompt_attention_mask=prompt_ids.attention_mask,
            )

        audio_arr = generation.cpu().float().numpy().squeeze()
        buf = io.BytesIO()
        sf.write(buf, audio_arr, model.config.sampling_rate, format="WAV")
        return Response(content=buf.getvalue(), media_type="audio/wav")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"TTS failed: {exc}") from exc


@app.websocket("/ws/transcribe/{lang}")
async def ws_transcribe(websocket: WebSocket, lang: str, decoding: Optional[str] = "rnnt"):
    await websocket.accept()
    mode = "ctc" if decoding == "ctc" else "rnnt"
    pcm_buffer = bytearray()
    chunk_bytes = TARGET_SR * 2 * 2

    try:
        model = get_asr()
        while True:
            data = await websocket.receive_bytes()
            pcm_buffer.extend(data)
            if len(pcm_buffer) >= chunk_bytes:
                audio_np = np.frombuffer(bytes(pcm_buffer), dtype=np.int16).astype(np.float32) / 32768.0
                wav = torch.from_numpy(audio_np).unsqueeze(0)
                text = str(model(wav, lang, mode)).strip()
                if text:
                    await websocket.send_json({"type": "partial", "language": lang, "text": text})
                overlap = int(TARGET_SR * 2 * 0.3)
                pcm_buffer = pcm_buffer[-overlap:]
    except WebSocketDisconnect:
        return


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8001")))
