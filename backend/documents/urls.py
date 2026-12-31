from django.urls import path
from .views import DocumentUploadView, QuestionAnswerView

urlpatterns = [
    path("upload/", DocumentUploadView.as_view(), name="upload"),
    path("ask/", QuestionAnswerView.as_view(), name="ask"),
]

