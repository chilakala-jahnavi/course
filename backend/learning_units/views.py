from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from django.db import transaction
from .models import LearningUnit  # Changed from LearningUnits to LearningUnit
from .serializers import LearningUnitSerializer, LearningUnitCreateSerializer
import logging

logger = logging.getLogger(__name__)


class LearningUnitsViewSet(viewsets.ModelViewSet):
    queryset = LearningUnit.objects.filter(lu_status='ACTIVE')
    permission_classes = [AllowAny]
    lookup_field = 'learning_unit_id'
    
    def get_serializer_class(self):
        if self.action == 'create':
            return LearningUnitCreateSerializer
        return LearningUnitSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        course_id = self.request.query_params.get('course_id')
        if course_id:
            queryset = queryset.filter(course__course_id=course_id)
        
        subject_id = self.request.query_params.get('subject_id')
        if subject_id:
            queryset = queryset.filter(subject__subject_id=subject_id)
        
        chapter_id = self.request.query_params.get('chapter_id')
        if chapter_id:
            queryset = queryset.filter(chapter__chapter_id=chapter_id)
        
        return queryset
    
    def create(self, request, *args, **kwargs):
        serializer = LearningUnitCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            data = serializer.validated_data
            unit = LearningUnit.objects.create(
                learning_unit_id=data['learning_unit_id'],
                lu_caption=data['lu_caption'],
                lu_type=data.get('lu_type', 'TEXT'),
                lu_mediatype=data.get('lu_mediatype'),
                lu_file_name=data.get('lu_file_name', ''),
                lu_file_location=data.get('lu_file_location', ''),
                lu_duration=data.get('lu_duration'),
                lu_preview_flag=data.get('lu_preview_flag', 'NO'),
                lu_status=data.get('lu_status', 'ACTIVE'),
                course_id=data.get('course_id'),
                subject_id=data.get('subject_id'),
                chapter_id=data.get('chapter_id'),
                created_by=request.user.username if request.user.is_authenticated else 'system'
            )
            
            return Response({
                'success': True,
                'message': 'Learning unit created successfully',
                'data': LearningUnitSerializer(unit).data
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response({
                'success': False,
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)