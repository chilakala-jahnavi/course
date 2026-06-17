from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action, api_view
from rest_framework.permissions import AllowAny
from django.db import transaction
from django.shortcuts import get_object_or_404
from .models import Course, CourseCategory
from .serializers import (
    CourseSerializer, 
    CourseListSerializer, 
    CourseCreateSerializer,
    CourseUpdateSerializer,
    CourseStatusSerializer,
    CourseCategorySerializer
)
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class CourseCategoryViewSet(viewsets.ModelViewSet):
    queryset = CourseCategory.objects.filter(is_active=True)
    serializer_class = CourseCategorySerializer
    permission_classes = [AllowAny]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        institution_id = self.request.query_params.get('institution_id')
        if institution_id:
            queryset = queryset.filter(institution_id=institution_id)
        return queryset


class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all()
    permission_classes = [AllowAny]
    serializer_class = CourseSerializer
    
    def get_serializer_class(self):
        if self.action == 'list':
            return CourseListSerializer
        elif self.action == 'create':
            return CourseCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return CourseUpdateSerializer
        return CourseSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        institution_id = self.request.query_params.get('institution_id')
        if institution_id:
            queryset = queryset.filter(institution_id=institution_id)
        return queryset
    
    @transaction.atomic
    def create(self, request, *args, **kwargs):
        """Create a new course - POST method handler"""
        print("=" * 60)
        print("CREATE COURSE - POST METHOD")
        print("Request data:", request.data)
        print("=" * 60)
        
        try:
            # Get data from request
            data = request.data
            institution_id = data.get('institution_id')
            course_name = data.get('course_name')
            
            if not institution_id:
                return Response({
                    'success': False,
                    'error': 'institution_id is required'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            if not course_name:
                return Response({
                    'success': False,
                    'error': 'course_name is required'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Generate course ID
            timestamp = datetime.now().strftime('%Y%m%d%H%M%S%f')[:-3]
            course_id = f"CRS{timestamp}"
            
            # Create course
            course = Course(
                course_id=course_id,
                course_code=course_id,
                course_name=course_name,
                institution_id=institution_id,
                course_short_name=data.get('course_short_name', ''),
                description=data.get('description', ''),
                difficulty_level=data.get('difficulty_level', 'BEGINNER'),
                delivery_mode=data.get('delivery_mode', 'ONLINE'),
                course_duration=data.get('course_duration') if data.get('course_duration') else None,
                duration_unit=data.get('duration_unit', 'MONTH'),
                course_fee=data.get('course_fee', 0),
                currency_code=data.get('currency_code', 'INR'),
                course_status=data.get('course_status', 'ACTIVE'),
                has_certificate=data.get('has_certificate', True),
                has_exam=data.get('has_exam', True),
                is_featured=data.get('is_featured', False),
                created_by=request.user.username if request.user.is_authenticated else 'system'
            )
            course.save()
            
            print(f"✅ Course created successfully: {course.course_name} (ID: {course.course_id})")
            
            return Response({
                'success': True,
                'message': 'Course created successfully',
                'course': {
                    'id': course.id,
                    'course_id': course.course_id,
                    'course_code': course.course_code,
                    'course_name': course.course_name,
                    'institution_id': course.institution_id,
                    'course_status': course.course_status,
                    'course_fee': str(course.course_fee),
                }
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            print(f"❌ Error creating course: {str(e)}")
            import traceback
            traceback.print_exc()
            return Response({
                'success': False,
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET', 'POST'])
def dashboard_stats(request):
    """Get dashboard statistics for courses"""
    institution_id = request.query_params.get('institution_id')
    
    queryset = Course.objects.all()
    if institution_id:
        queryset = queryset.filter(institution_id=institution_id)
    
    stats = {
        'total_courses': queryset.count(),
        'active_courses': queryset.filter(course_status='ACTIVE').count(),
        'draft_courses': queryset.filter(course_status='DRAFT').count(),
        'inactive_courses': queryset.filter(course_status='INACTIVE').count(),
    }
    return Response(stats)