from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.utils import timezone
from django.db import transaction
from .models import Enrollment, PaymentVerificationLog, CourseMaster
from .serializers import (
    EnrollmentSerializer,
    OperatorEnrollmentSerializer,
    PaymentVerificationLogSerializer,
    PaymentProofSerializer,
    ApprovalSerializer,
)


class EnrollView(APIView):
    """Enroll a user in a course"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        course_id = request.data.get('course_id')
        user = request.user
        
        if not course_id:
            return Response({
                'success': False,
                'message': 'course_id is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            course = CourseMaster.objects.get(course_id=course_id, course_status='ACTIVE')
        except CourseMaster.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Course not found or inactive'
            }, status=status.HTTP_404_NOT_FOUND)
        
        existing = Enrollment.objects.filter(user=user, course=course).first()
        if existing:
            return Response({
                'success': False,
                'message': 'Already enrolled in this course',
                'enrollment_id': existing.enrollment_id,
                'status': existing.status
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if course.is_free:
            enrollment = Enrollment.objects.create(
                user=user,
                course=course,
                institution=course.institution,
                status='active'
            )
            return Response({
                'success': True,
                'message': 'Successfully enrolled!',
                'enrollment_id': enrollment.enrollment_id,
                'status': 'active'
            }, status=status.HTTP_201_CREATED)
        
        enrollment = Enrollment.objects.create(
            user=user,
            course=course,
            institution=course.institution,
            status='for_approval'
        )
        
        return Response({
            'success': True,
            'message': 'Enrollment submitted for approval. Please upload payment proof.',
            'enrollment_id': enrollment.enrollment_id,
            'status': 'for_approval',
            'course_fee': str(course.course_fee),
            'currency': course.currency_code
        }, status=status.HTTP_201_CREATED)


class MyEnrollmentsView(APIView):
    """Get current user's enrollments"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        enrollments = Enrollment.objects.filter(user=request.user).order_by('-enrolled_at')
        serializer = EnrollmentSerializer(enrollments, many=True)
        return Response({
            'success': True,
            'enrollments': serializer.data,
            'total': enrollments.count()
        })


class UploadPaymentProofView(APIView):
    """Upload payment proof for an enrollment"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, enrollment_id):
        try:
            enrollment = Enrollment.objects.get(
                enrollment_id=enrollment_id,
                user=request.user,
                status='for_approval'
            )
        except Enrollment.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Enrollment not found or already processed'
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = PaymentProofSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        enrollment.payment_reference_number = serializer.validated_data['payment_reference_number']
        enrollment.payment_date = serializer.validated_data['payment_date']
        
        if request.FILES.get('transaction_image'):
            enrollment.payment_image = request.FILES['transaction_image']
        
        enrollment.payment_uploaded_at = timezone.now()
        enrollment.save()
        
        return Response({
            'success': True,
            'message': 'Payment proof uploaded successfully',
            'enrollment_id': enrollment.enrollment_id
        })


class OperatorPendingView(APIView):
    """Get pending enrollments for operator approval"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        enrollments = Enrollment.objects.filter(
            status='for_approval'
        ).order_by('enrolled_at')
        
        serializer = OperatorEnrollmentSerializer(enrollments, many=True)
        return Response({
            'success': True,
            'pending': serializer.data,
            'count': enrollments.count()
        })


class OperatorAllEnrollmentsView(APIView):
    """Get all enrollments for operator"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        status_filter = request.query_params.get('status')
        queryset = Enrollment.objects.all().order_by('-enrolled_at')
        
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        serializer = OperatorEnrollmentSerializer(queryset, many=True)
        return Response({
            'success': True,
            'enrollments': serializer.data,
            'total': queryset.count()
        })


class OperatorApproveView(APIView):
    """Approve or reject an enrollment"""
    permission_classes = [IsAuthenticated]
    
    @transaction.atomic
    def post(self, request, enrollment_id):
        try:
            enrollment = Enrollment.objects.get(enrollment_id=enrollment_id)
        except Enrollment.DoesNotExist:
            return Response({
                'success': False,
                'message': 'Enrollment not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = ApprovalSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        validated_data = serializer.validated_data
        action = validated_data['action']
        remarks = validated_data.get('remarks', '')
        old_status = enrollment.status
        
        if action == 'approve':
            enrollment.status = 'active'
            enrollment.approved_by = request.user
            enrollment.approved_at = timezone.now()
            enrollment.rejection_remarks = ''
            enrollment.bank_reference_number = validated_data.get('bank_reference_number', '')
            message = 'Enrollment approved successfully'
        else:
            enrollment.status = 'rejected'
            enrollment.rejection_remarks = remarks or 'Enrollment rejected by operator'
            message = 'Enrollment rejected'
        
        enrollment.save()
        
        PaymentVerificationLog.objects.create(
            enrollment=enrollment,
            institution=enrollment.institution,
            old_status=old_status,
            new_status=enrollment.status,
            changed_by=request.user,
            remarks=remarks
        )
        
        return Response({
            'success': True,
            'message': message,
            'enrollment_id': enrollment.enrollment_id,
            'status': enrollment.status
        })


class EnrollmentStatsView(APIView):
    """Get enrollment statistics"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        stats = {
            'total_enrollments': Enrollment.objects.count(),
            'active_enrollments': Enrollment.objects.filter(status='active').count(),
            'pending_enrollments': Enrollment.objects.filter(status='pending').count(),
            'for_approval_enrollments': Enrollment.objects.filter(status='for_approval').count(),
            'completed_enrollments': Enrollment.objects.filter(status='completed').count(),
            'rejected_enrollments': Enrollment.objects.filter(status='rejected').count(),
            'cancelled_enrollments': Enrollment.objects.filter(status='cancelled').count(),
        }
        return Response(stats)


class RecentEnrollmentsView(APIView):
    """Get recent enrollments"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        limit = int(request.query_params.get('limit', 10))
        enrollments = Enrollment.objects.order_by('-enrolled_at')[:limit]
        
        data = [{
            'id': e.enrollment_id,
            'student': e.user.user_name,
            'course': e.course.course_name,
            'date': e.enrolled_at.strftime('%Y-%m-%d %H:%M'),
            'status': e.status,
        } for e in enrollments]
        
        return Response({
            'success': True,
            'data': data,
            'total': len(data)
        })