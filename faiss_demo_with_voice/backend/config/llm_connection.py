import os
from langchain_openai import AzureChatOpenAI, AzureOpenAIEmbeddings
from openai import AzureOpenAI
from dotenv import load_dotenv

load_dotenv()

def llm_instance():
    return AzureChatOpenAI(
        azure_deployment=os.getenv("AZURE_LLM_DEPLOYMENT"),
        azure_endpoint=os.getenv("AZURE_ENDPOINT"),
        api_key=os.getenv("AZURE_API_KEY"),
        api_version=os.getenv("AZURE_API_VERSION"),
    )

def azure_transcribe_instance():
     return AzureOpenAI(
        api_key=os.getenv("AZURE_API_KEY"),
        azure_endpoint=os.getenv("AZURE_ENDPOINT"),
        api_version=os.getenv("AZURE_API_VERSION"),
        azure_deployment=os.getenv("AZURE_AUDIO_DEPLOYMENT_NAME"),
    )

def azure_tts_instance():
     return AzureOpenAI(
        api_key=os.getenv("AZURE_TTS_VOICE_API_KEY"),
        azure_endpoint=os.getenv("AZURE_TTS_ENDPOINT"),
        api_version=os.getenv("AZURE_TTS_VERSION")
        )

def azure_embedding_client():
     return AzureOpenAIEmbeddings(
        api_key=os.getenv("AZURE_EMBEDDING_KEY"),
        azure_endpoint=os.getenv("AZURE_EMBEDDING_ENDPOINT"),
        api_version=os.getenv("AZURE_EMBEDDING_VERSION"),
        azure_deployment=os.getenv("AZURE_EMBEDDING_DEPLOYMENT_NAME")
     )