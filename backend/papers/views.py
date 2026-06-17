from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import PapersMaster
from .serializers import PapersMasterSerializer

class PapersMasterViewSet(viewsets.ModelViewSet):
    queryset = PapersMaster.objects.filter(paper_status='ACTIVE')
    serializer_class = PapersMasterSerializer
    permission_classes = [AllowAny]
    lookup_field = 'paper_id'
    
    def get_queryset(self):
        queryset = super().get_queryset()
        subject_id = self.request.query_params.get('subject_id')
        if subject_id:
            queryset = queryset.filter(subject_id=subject_id)
        return queryset