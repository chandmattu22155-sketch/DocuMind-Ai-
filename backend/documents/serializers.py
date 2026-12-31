from rest_framework import serializers
from .models import Document


class DocumentSerializer(serializers.ModelSerializer):
    file = serializers.FileField(required=True)

    class Meta:

        model = Document
        fields = ["id", "file", "uploaded_at"]

    def validate_file(self, value):
        if not value.name.lower().endswith(".pdf"):
            raise serializers.ValidationError(
                "Only pdf files are allowed"
            )

        return value



class QuestionSerializer(serializers.Serializer):

    document_id = serializers.IntegerField(min_value=1)
    question = serializers.CharField()




    
