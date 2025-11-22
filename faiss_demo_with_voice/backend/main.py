from fastapi import FastAPI, UploadFile, File, Body
from fastapi.middleware.cors import CORSMiddleware
from config.llm_connection import (llm_instance, azure_transcribe_instance, azure_tts_instance)
from service.faiss import get_response_from_llm, pdf_loader, store_vector
from service.audio_service import send_speech, get_transcribe, get_speech_bytes
from dotenv import load_dotenv
import base64
import os

load_dotenv()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
file_path = os.path.join(BASE_DIR, "doc", "assignment.pdf")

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


@app.get("/build-index")
def build_index():
    docs = pdf_loader(file_path)
    store_vector(docs)
    return {"status": "index rebuilt successfully"}


@app.post("/ask-me")
def rag_chat(transcribe_text: str = Body(...)):
    return {"question": transcribe_text,
            "answer": get_response_from_llm(question=transcribe_text)}

@app.post("/ask-me-audio")
def rag_chat(audio_file: UploadFile = File(...)):
    try:
        transcribe = get_transcribe(audio_file)
        llm_response = get_response_from_llm(question=transcribe)
        tty_bytes = get_speech_bytes(llm_response)
        audio_base64 = base64.b64encode(tty_bytes).decode("utf-8") 
        return {
            "transcribe_text": transcribe,
            "response": llm_response,
            "speech_response": audio_base64
        }
    
    except Exception as e:
        return {"Error": f"Error while handling: {e}"}
