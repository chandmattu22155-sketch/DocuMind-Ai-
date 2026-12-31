from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from drf_spectacular.utils import extend_schema
from rest_framework.parsers import MultiPartParser
from .models import Document


from .serializers import DocumentSerializer, QuestionSerializer

from .utils import(
    extract_pdf_text,
    create_chunks,
    generate_embeddings,
    save_chunks,
    generate_query_embedding,
    retrieve_chunks,
    generate_answer
)


class DocumentUploadView(APIView):
    parser_classes = [MultiPartParser]

    @extend_schema(
        summary="Upload PDF Document",
        description="Only PDF files are allowed.",
        request={
            "multipart/form-data": DocumentSerializer
        },
        responses={201: dict},
        tags=["Documents"]
    )
    def post(self, request):
        serializer = DocumentSerializer(data=request.data)




        if serializer.is_valid():
            document = serializer.save()

            pages = extract_pdf_text(document.file.path)
            chunks = create_chunks(pages)
            embeddings = generate_embeddings(chunks)
            total_chunks = save_chunks(
                document,
                chunks,
                embeddings
            )

            return Response({
                "message": "PDF uploaded successfully",
                "document_id": document.id,
                "total_pages": len(pages),
                "total_chunks": total_chunks
            }, status=status.HTTP_201_CREATED)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )



class QuestionAnswerView(APIView):

    @extend_schema(
        summary="Ask a Question",
        description="Ask a question about an uploaded PDF.",
        request=QuestionSerializer,
        responses={200: dict},
        tags=["Documents"]
    )
    def post(self, request):
        serializer = QuestionSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        document_id = serializer.validated_data["document_id"]
        question = serializer.validated_data["question"]

        if not Document.objects.filter(id=document_id).exists():
            return Response(
                {"error": "Document not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        query_embedding = generate_query_embedding(question)

        chunks = retrieve_chunks(document_id, query_embedding)

        if not chunks:
            return Response(
                {"error": "No chunks found"},
                status=status.HTTP_404_NOT_FOUND
            )

        answer = generate_answer(question, chunks)

        return Response({
            "document_id": document_id,
            "question": question,
            "answer": answer
        }, status=status.HTTP_200_OK)


    
    