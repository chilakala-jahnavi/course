from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import ChapterMaster
from .serializers import ChapterMasterSerializer

class ChapterMasterViewSet(viewsets.ModelViewSet):
    queryset = ChapterMaster.objects.filter(chapter_status='ACTIVE')
    serializer_class = ChapterMasterSerializer
    permission_classes = [AllowAny]
    lookup_field = 'chapter_id'
    
    def get_queryset(self):
        queryset = super().get_queryset()
        paper_id = self.request.query_params.get('paper_id')
        if paper_id:
            queryset = queryset.filter(paper_id=paper_id)
        return queryset