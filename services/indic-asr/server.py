"""
Ecoli Indic ASR Microservice (FastAPI + ONNX / Transformers)
Supports:
  - ai4bharat/indic-conformer-600m-multilingual (22 official Indian languages, CTC + RNNT)
  - bodhan-ai/indic-transcribe-core (25 Indian languages)

Set INDIC_ASR_MODEL in environment to switch models, and point Ecoli Next.js
INDIC_ASR_URL=http://localhost:8001 in .env.local.
"""

import io
import os
import tempfile
import subprocess
from typing import Optional

import numpy as np
import torch
import torchaudio
from fastapi import FastAPI, File, Form, HTTPException, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from transformers import AutoModel

MODEL_ID = os.getenv("INDIC_ASR_MODEL", "ai4bharat/indic-conformer-600m-multilingual")
HF_TOKEN = os.getenv("HF_TOKEN") or None
TARGET_SR = 16000

app = FastAPI(title="Ecoli Indic ASR Microservice", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_model = None


def get_model():
    global _model
    if _model is None:
        _model = AutoModel.from_pretrained(
            MODEL_ID,
            trust_remote_code=True,
            token=HF_TOKEN,
        )
        if torch.cuda.is_available():
            _model = _model.to("cuda")
    return _model


def load_audio_16k_mono(raw_bytes: bytes, suffix: str = ".webm") -> torch.Tensor:
    """Decode WebM/WAV/FLAC/OGG into a 16kHz mono float32 tensor [1, T]."""
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp_in:
        tmp_in.write(raw_bytes)
        in_path = tmp_in.name

    wav_path = f"{in_path}.wav"
    try:
        # Use ffmpeg if available for WebM/Opus browser recordings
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


@app.get("/health")
def health():
    return {
        "ok": True,
        "model": MODEL_ID,
        "cuda": torch.cuda.is_available(),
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
        model = get_model()
        text = model(wav, lang, mode)
        return {
            "text": str(text).strip(),
            "language": lang,
            "decoding": mode,
            "model": MODEL_ID,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"ASR inference failed: {exc}") from exc


@app.websocket("/ws/transcribe/{lang}")
async def ws_transcribe(websocket: WebSocket, lang: str, decoding: Optional[str] = "rnnt"):
    """Full-duplex streaming endpoint receiving 16kHz 16-bit mono PCM frames."""
    await websocket.accept()
    mode = "ctc" if decoding == "ctc" else "rnnt"
    pcm_buffer = bytearray()
    chunk_bytes = TARGET_SR * 2 * 2  # 2-second rolling window

    try:
        model = get_model()
        while True:
            data = await websocket.receive_bytes()
            pcm_buffer.extend(data)
            if len(pcm_buffer) >= chunk_bytes:
                audio_np = np.frombuffer(bytes(pcm_buffer), dtype=np.int16).astype(np.float32) / 32768.0
                wav = torch.from_numpy(audio_np).unsqueeze(0)
                text = str(model(wav, lang, mode)).strip()
                if text:
                    await websocket.send_json({"type": "partial", "language": lang, "text": text})
                # Keep 0.3s overlap for word boundary continuity
                overlap = int(TARGET_SR * 2 * 0.3)
                pcm_buffer = pcm_buffer[-overlap:]
    except WebSocketDisconnect:
        return
    except Exception as exc:
        await websocket.send_json({"type": "error", "detail": str(exc)})
        await websocket.close()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8001")))
