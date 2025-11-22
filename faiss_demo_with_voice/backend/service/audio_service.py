from config.llm_connection import azure_transcribe_instance, azure_tts_instance
from fastapi.responses import StreamingResponse
import io

transcribe_client = azure_transcribe_instance()
tts_client = azure_tts_instance()


def get_transcribe(audio):
    audio_byte = audio.file.read()
    audio.file.close()
    audio_transcript = transcribe_client.audio.transcriptions.create(
        file=(audio.filename, audio_byte, "audio/m4a"),
        model="gpt-4o-mini-transcribe"
    ).text
    return audio_transcript

def get_speech_bytes(text):
    tts_audio = tts_client.audio.speech.create(
        input=text,
        model="gpt-4o-mini-tts",
        voice="echo",
    )
    return tts_audio.read()

def send_speech(response_text):
    tts_audio = tts_client.audio.speech.create(
        input=response_text,
        model="gpt-4o-mini-tts",
        voice="echo"
    )

    audio_bytes = tts_audio.read()
    with open("speech.mp3", "wb") as f:
        f.write(audio_bytes)

    return StreamingResponse(io.BytesIO(audio_bytes), media_type="audio/mpeg")