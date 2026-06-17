"""
Samcomm Platform — User Views
"""

import csv
import logging
from io import StringIO
from django.utils import timezone
from django.http import HttpResponse
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate

from .models import User, BulkUploadHistory
from .serializers import (
    SuperAdminCreateSerializer,
    SuperAdminResponseSerializer,
    InstitutionIdCheckSerializer,
    StudentRegistrationSerializer,
    BulkUploadHistorySerializer,
    UserListSerializer,
    UserSerializer,
    PasswordChangeSerializer,
)
from .permissions import SetupTokenPermission, IsAdmin

logger = logging.getLogger(__name__)


# ==================== SUPER ADMIN CREATION ====================

class SuperAdminCreateView(APIView):
    permission_classes = [SetupTokenPermission]

    def post(self, request):
        serializer = SuperAdminCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        user = serializer.save()
        response_data = SuperAdminResponseSerializer(user).data
        return Response({
            "success": True,
            "message": "Super Admin created successfully.",
            "data": response_data,
        }, status=status.HTTP_201_CREATED)


# ==================== INSTITUTION VALIDATION ====================

class InstitutionIdCheckView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, institution_id):
        exists = User.objects.filter(institution_id=institution_id.upper()).exists()
        return Response({"available": not exists}, status=status.HTTP_200_OK)


# ==================== AUTHENTICATION ====================

class LoginView(APIView):
    """
    Custom Login View that works with user_id field
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        user_id = request.data.get('user_name')
        password = request.data.get('password')
        
        print(f"Login attempt - user_name: {user_id}")
        
        if not user_id or not password:
            return Response(
                {'detail': 'user_name and password are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            # Find user by user_id
            user = User.objects.get(user_id=user_id)
            print(f"User found: {user.user_id}")
            
            # Check password
            if user.check_password(password):
                print(f"Password correct for: {user.user_id}")
                refresh = RefreshToken.for_user(user)
                
                return Response({
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                    'user': {
                        'id': user.id,
                        'user_name': user.user_name,
                        'email': user.email_id,
                        'user_designation': user.user_designation,
                        'institution_id': user.institution_id,
                    }
                })
            else:
                print(f"Password incorrect for: {user.user_id}")
                return Response(
                    {'detail': 'Invalid credentials'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
                
        except User.DoesNotExist:
            print(f"User not found: {user_id}")
            return Response(
                {'detail': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )


class TokenRefreshView(APIView):
    """
    Token refresh view
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh_token = request.data.get('refresh')
        
        if not refresh_token:
            return Response(
                {'detail': 'Refresh token required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            refresh = RefreshToken(refresh_token)
            return Response({
                'access': str(refresh.access_token)
            })
        except Exception as e:
            return Response(
                {'detail': 'Invalid refresh token'},
                status=status.HTTP_401_UNAUTHORIZED
            )


# ==================== STUDENT REGISTRATION ====================

class StudentRegistrationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = StudentRegistrationSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        user = serializer.save()
        return Response({
            "success": True,
            "message": "Student registered successfully",
            "student_id": user.user_id,
        }, status=status.HTTP_201_CREATED)


# ==================== BULK UPLOAD ====================

class BulkUploadView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def post(self, request):
        print("=" * 60)
        print("BULK UPLOAD CALLED")
        print("=" * 60)
        
        if 'file' not in request.FILES:
            return Response({
                'success': False,
                'message': 'No file provided'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        csv_file = request.FILES['file']
        
        if not csv_file.name.endswith('.csv'):
            return Response({
                'success': False,
                'message': 'Only CSV files are supported'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            file_content = csv_file.read().decode('utf-8')
            csv_reader = csv.DictReader(StringIO(file_content))
            
            successful = 0
            failed = 0
            errors = []
            created_users = []
            
            for row_num, row in enumerate(csv_reader, start=2):
                try:
                    user_id = row.get('user_id', row.get('username', '')).strip()
                    email_id = row.get('email', row.get('email_id', '')).strip()
                    user_name = row.get('user_name', row.get('full_name', row.get('name', ''))).strip()
                    mobile_number = row.get('mobile_number', row.get('phone_number', row.get('phone', ''))).strip()
                    user_designation = row.get('user_designation', row.get('role', 'STUDENT')).strip().upper()
                    institution_id = row.get('institution_id', request.user.institution_id)
                    institution_name = row.get('institution_name', request.user.institution_name)
                    
                    if not user_id or not email_id:
                        errors.append(f"Row {row_num}: User ID and Email are required")
                        failed += 1
                        continue
                    
                    if User.objects.filter(user_id=user_id).exists():
                        errors.append(f"Row {row_num}: User ID '{user_id}' already exists")
                        failed += 1
                        continue
                    
                    if User.objects.filter(email_id=email_id).exists():
                        errors.append(f"Row {row_num}: Email '{email_id}' already exists")
                        failed += 1
                        continue
                    
                    if mobile_number and len(mobile_number) >= 4:
                        password = f"{user_id}@{mobile_number[-4:]}"
                    else:
                        password = f"{user_id}@123"
                    
                    if not user_name:
                        user_name = user_id
                    
                    user = User(
                        user_id=user_id,
                        email_id=email_id,
                        user_name=user_name,
                        mobile_number=mobile_number or '',
                        user_designation=user_designation,
                        institution_id=institution_id,
                        institution_name=institution_name,
                        user_status='Active',
                        is_active=True,
                        cr_by=request.user.user_id,
                        cr_date_time=timezone.now(),
                        password_cr_date=timezone.now(),
                        password_reset_flag=True
                    )
                    user.set_password(password)
                    user.save()
                    
                    successful += 1
                    created_users.append({
                        'user_id': user_id,
                        'email': email_id,
                        'password': password,
                        'user_name': user_name
                    })
                    
                except Exception as e:
                    errors.append(f"Row {row_num}: {str(e)}")
                    failed += 1
            
            BulkUploadHistory.objects.create(
                admin_user=request.user,
                file_name=csv_file.name,
                total_records=successful + failed,
                successful_records=successful,
                failed_records=failed,
                status='completed',
                institution_id=request.user.institution_id,
                error_log=errors[:20]
            )
            
            return Response({
                'success': True,
                'message': f'Upload complete. {successful} created, {failed} failed',
                'success_count': successful,
                'failed_count': failed,
                'total': successful + failed,
                'errors': errors[:20],
                'created_users': created_users[:10]
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            print(f"Error: {str(e)}")
            import traceback
            traceback.print_exc()
            return Response({
                'success': False,
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class UploadHistoryView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        uploads = BulkUploadHistory.objects.filter(admin_user=request.user).order_by('-upload_date')
        serializer = BulkUploadHistorySerializer(uploads, many=True)
        return Response({
            "success": True,
            "data": serializer.data,
            "total": uploads.count()
        })


class DownloadTemplateView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="user_upload_template.csv"'
        
        writer = csv.writer(response)
        writer.writerow(['user_id', 'email', 'user_name', 'mobile_number', 'user_designation'])
        writer.writerow(['john_doe', 'john@example.com', 'John Doe', '9876543210', 'STUDENT'])
        writer.writerow(['jane_smith', 'jane@example.com', 'Jane Smith', '9876543211', 'TEACHER'])
        writer.writerow(['admin_user', 'admin@example.com', 'Admin User', '9876543212', 'ADMIN'])
        
        return response


class UserListView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        user = request.user
        
        if user.user_designation == 'SUPER_ADMIN':
            queryset = User.objects.all()
        else:
            queryset = User.objects.filter(institution_id=user.institution_id)
        
        serializer = UserListSerializer(queryset, many=True)
        return Response({
            "success": True,
            "data": serializer.data,
            "total": queryset.count()
        })


class PasswordChangeView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        serializer = PasswordChangeSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                "success": False,
                "message": "Validation failed.",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
        
        user = request.user
        
        if not user.check_password(serializer.validated_data['current_password']):
            return Response({
                "success": False,
                "message": "Current password is incorrect."
            }, status=status.HTTP_400_BAD_REQUEST)
        
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        
        return Response({
            "success": True,
            "message": "Password changed successfully."
        })


class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]
    
    def get(self, request):
        user = request.user
        
        if user.user_designation == 'SUPER_ADMIN':
            total_users = User.objects.count()
            active_users = User.objects.filter(user_status='Active').count()
            admin_count = User.objects.filter(user_designation='ADMIN').count()
            student_count = User.objects.filter(user_designation='STUDENT').count()
            recent_uploads = BulkUploadHistory.objects.count()
        else:
            total_users = User.objects.filter(institution_id=user.institution_id).count()
            active_users = User.objects.filter(institution_id=user.institution_id, user_status='Active').count()
            admin_count = User.objects.filter(institution_id=user.institution_id, user_designation='ADMIN').count()
            student_count = User.objects.filter(institution_id=user.institution_id, user_designation='STUDENT').count()
            recent_uploads = BulkUploadHistory.objects.filter(admin_user=user).count()
        
        return Response({
            "success": True,
            "data": {
                "total_users": total_users,
                "active_users": active_users,
                "admin_count": admin_count,
                "student_count": student_count,
                "recent_uploads": recent_uploads,
            }
        })


# ==================== USER PROFILE ====================

class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        return Response({
            'id': user.id,
            'user_name': user.user_name,
            'email': user.email_id,
            'user_designation': user.user_designation,
            'institution_id': user.institution_id,
            'is_active': user.is_active,
        })