from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import SubjectMaster
from .serializers import SubjectMasterSerializer

class SubjectMasterViewSet(viewsets.ModelViewSet):
    queryset = SubjectMaster.objects.filter(subject_status='ACTIVE')
    serializer_class = SubjectMasterSerializer
    permission_classes = [AllowAny]
    lookup_field = 'subject_id'
    
    def get_queryset(self):
        queryset = super().get_queryset()
        course_id = self.request.query_params.get('course_id')
        if course_id:
            queryset = queryset.filter(course_id=course_id)
        return queryset