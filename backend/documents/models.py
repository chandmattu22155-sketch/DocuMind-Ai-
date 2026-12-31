from django.db import models
from pgvector.django import VectorField


class Document(models.Model):
    file = models.FileField(upload_to="pdfs/")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.file.name




class DocumentChunk(models.Model):
    document = models.ForeignKey(
        Document,
        on_delete=models.CASCADE,
        related_name="chunks"
    )

    content = models.TextField()
    page_number = models.PositiveIntegerField()
    embedding = VectorField(dimensions=768)

    def __str__(self):
        return f"Page {self.page_number} - {self.content[:50]}"


    



    