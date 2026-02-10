import os
from langchain_chroma import Chroma
from langchain_openai import OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document

class VectorDBService:
    def __init__(self):
        self.embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
        self.persist_directory = os.getenv("DATABASE_PATH", "./chroma_db")

    def upsert_job_description(self, job_id: str, jd_text: str):
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=800,
            chunk_overlap=100,
            separators=["\n\n", "\n", ". "]
        )
        
        docs = [Document(page_content=chunk, metadata={"job_id": job_id}) 
                for chunk in splitter.split_text(jd_text)]
        
        vectorstore = Chroma.from_documents(
            documents=docs,
            embedding=self.embeddings,
            persist_directory=self.persist_directory,
            collection_name=f"job_{job_id}"
        )
        return vectorstore

    def get_retriever(self, job_id: str):
        vectorstore = Chroma(
            persist_directory=self.persist_directory,
            embedding_function=self.embeddings,
            collection_name=f"job_{job_id}"
        )
        return vectorstore.as_retriever(search_kwargs={"k": 5})

db_service = VectorDBService()