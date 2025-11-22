from config.llm_connection import azure_embedding_client, llm_instance
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
import os

azure_embedding = azure_embedding_client()
azure_llm = llm_instance()

file_path = r"C:\Users\gagan\OneDrive\Desktop\speech_rag\rag\doc\assignment.pdf"
load_path =r"D:\LearningMaterials\Data Science\Python\Practice\RAG\faiss\vectorstore"

# LOADER
def pdf_loader(file_path: str):
    loader = PyPDFLoader(file_path=file_path, mode='page')
    docs = loader.load()
    return docs[:5]

# CHUNKER
def chunker(docs, chunk_size=200, chunk_overlap=100):
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap
    )
    return text_splitter.split_documents(docs)

# STORE VECTOR
def store_vector(docs, load_path=load_path,):
    try:
        chunks = chunker(docs)

        if not os.path.exists(load_path):
            vectorstore = FAISS.from_documents(
                documents=chunks,  
                embedding=azure_embedding
            )
            vectorstore.save_local(load_path)
            print("FAISS index created.")
        else:
            vectorstore = FAISS.load_local(
                folder_path=load_path,
                embeddings=azure_embedding,
                allow_dangerous_deserialization=True
            )
            vectorstore.add_documents(chunks)
            vectorstore.save_local(load_path)
            print("FAISS index updated.")
    except Exception as e:
        return f"There is an error: {e}."
    
# SEARCH QUERY
def search_query(query, k=5):
    try:
        load_vector = FAISS.load_local(folder_path=load_path, embeddings=azure_embedding, allow_dangerous_deserialization=True)
        response = load_vector.similarity_search(query=query, k=k)
        return response
    except Exception as e:
        return f"There is an error while processing: {e}"

# FORMAT RAG CONTEXT
def format_docs(docs):
    return "\n\n".join([d.page_content for d in docs])

# AGUMENT AND GENERATE RESPONSE
def get_response_from_llm(question):
    process_question = search_query(query=question)

    context = format_docs(process_question) 

    prompt = (
        "You are assitant. Help tutor to find correct response from the documents.\n\n"
        f"Context:\n{context}\n\n"
        f"Question: {question}"
    )
    try:
        response = azure_llm.invoke(prompt)
        return response.content
    except Exception as e:
        return f"Sorry, we are not able to process, {e}"


# docs = pdf_loader(file_path)
# store_vector(docs)