from fastapi import FastAPI, UploadFile, File, Body
from fastapi.middleware.cors import CORSMiddleware
from config.llm_connection import (llm_instance, azure_transcribe_instance, azure_tts_instance)
from fastapi.responses import StreamingResponse
from service.faiss import get_response_from_llm
import io

llm_client = llm_instance()
transcribe_client = azure_transcribe_instance()
tts_client = azure_tts_instance()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/transcribe")
def transcribe_audio(audio_file: UploadFile = File(...)):
    audio_byte = audio_file.file.read()
    audio_transcript = transcribe_client.audio.transcriptions.create(
        file=(audio_file.filename, audio_byte, "audio/webm"),
        model="gpt-4o-mini-transcribe"
    )

    return {"transcript": audio_transcript.text}

@app.post("/ask-me")
def rag_chat(transcribe_text: str = Body(...)):
    return {"question": transcribe_text,
            "answer": get_response_from_llm(question=transcribe_text)}


@app.post("/text-speech")
def text_speech(response_text: str = Body(...)):
    speech = tts_client.audio.speech.create(
        input=response_text,
        model="gpt-4o-mini-tts",
        voice="echo",
    )

    return StreamingResponse(io.BytesIO(speech.read()), media_type="audio/mpeg")
