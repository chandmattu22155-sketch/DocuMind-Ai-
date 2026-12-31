import pymupdf
import requests
from .models import DocumentChunk
from pgvector.django import CosineDistance


def extract_pdf_text(file_path):
    pages = []


    with pymupdf.open(file_path) as pdf:
        for page_number, page in enumerate(pdf, start=1):
            text = page.get_text().strip()


            if text:
                pages.append({
                    "page_number": page_number,
                    "text": text
                })

    return pages





def create_chunks(pages, chunk_size=300, overlap=50):
    chunks = []
    
    for page in pages:
        words = page["text"].split()


        for i in range(0, len(words), chunk_size - overlap):
            chunk = " ".join(words[i:i + chunk_size])


            chunks.append({
                "page_number": page["page_number"],
                "content": chunk
            })


            if i + chunk_size >= len(words):
                break
            
            
    return chunks





def generate_embeddings(chunks):

    texts = [
        "search_document: " + chunk["content"]
        for chunk in chunks
    ]


    response = requests.post(
        "http://localhost:11434/api/embed",

        json={
            "model": "nomic-embed-text",
            "input": texts
        },
        timeout=300
    )

    response.raise_for_status()

    embeddings = response.json()["embeddings"]

    return embeddings




def save_chunks(document, chunks, embeddings):
    chunk_objects = []

    for chunk, embedding in zip(chunks, embeddings, strict=True):
        chunk_objects.append(
            DocumentChunk(
                document=document,
                content=chunk["content"],
                page_number=chunk["page_number"],
                embedding=embedding
            )
        )

    DocumentChunk.objects.bulk_create(chunk_objects)

    return len(chunk_objects)



def generate_query_embedding(question):
    response = requests.post(
        "http://localhost:11434/api/embed",
        json={
            "model": "nomic-embed-text",
            "input": "search_query: " + question
        },
        timeout=300
    )

    response.raise_for_status()

    embedding = response.json()["embeddings"][0]

    return embedding




def retrieve_chunks(document_id, query_embedding, limit=3):
    chunks = DocumentChunk.objects.filter(
        document_id=document_id
    ).annotate(
        distance=CosineDistance("embedding", query_embedding)
    ).order_by("distance")[:limit]

    return chunks



def generate_answer(question, chunks):

    context = "\n\n".join(
        f"Page {chunk.page_number}:\n{chunk.content}"
        for chunk in chunks
    )

    prompt = f"""
    You are a document question-answering assistant.

    Answer the question using only the provided context.

    Rules:
    - Do not use outside knowledge.
    - Give a clear and simple answer.
    - Mention relevant page numbers.
    - If the answer is not available in the context,
      say "Answer not found in the provided context."

    Context:
    {context}

    Question:
    {question}

    Answer:
    """

    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "qwen3:4b-instruct",
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": 0.1
            }
        },
        timeout=300
    )

    response.raise_for_status()

    answer = response.json()["response"]

    return answer


