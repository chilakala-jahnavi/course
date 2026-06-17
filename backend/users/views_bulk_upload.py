from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from .models import User, BulkUploadHistory
from .bulk_upload_service import BulkUserUploadService
import logging

logger = logging.getLogger(__name__)

class BulkUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]
    
    def post(self, request):
        file = request.FILES.get('file')
        
        if not file:
            return Response({
                'success': False,
                'error': 'No file provided'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Check file type
        if not file.name.endswith(('.csv', '.xlsx', '.xls')):
            return Response({
                'success': False,
                'error': 'Invalid file type. Please upload CSV or Excel file.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Get admin user from request
            admin_user = request.user
            
            # Process the bulk upload
            result = BulkUserUploadService.process_bulk_upload(file, admin_user)
            
            if result.get('success'):
                return Response({
                    'success': True,
                    'message': 'Bulk upload completed successfully',
                    'success_count': result.get('successful', 0),
                    'failed_count': result.get('failed', 0),
                    'total_count': result.get('total_records', 0),
                    'generated_passwords': result.get('generated_passwords', [])
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'success': False,
                    'error': result.get('error', 'Upload failed')
                }, status=status.HTTP_400_BAD_REQUEST)
                
        except Exception as e:
            logger.error(f"Bulk upload error: {str(e)}")
            return Response({
                'success': False,
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class BulkUploadHistoryView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        try:
            history = BulkUploadHistory.objects.filter(
                admin_user=request.user
            ).order_by('-created_at')[:20]
            
            data = []
            for record in history:
                data.append({
                    'id': record.id,
                    'file_name': record.file_name,
                    'total_records': record.total_records,
                    'successful_records': record.successful_records,
                    'failed_records': record.failed_records,
                    'status': record.status,
                    'created_at': record.created_at.strftime('%Y-%m-%d %H:%M:%S')
                })
            
            return Response({
                'success': True,
                'history': data
            })
        except Exception as e:
            return Response({
                'success': False,
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class DownloadTemplateView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        import csv
        from django.http import HttpResponse
        
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="bulk_upload_template.csv"'
        
        writer = csv.writer(response)
        writer.writerow(['username', 'email', 'first_name', 'last_name', 'phone_number'])
        writer.writerow(['john_doe', 'john@example.com', 'John', 'Doe', '9876543210'])
        writer.writerow(['jane_smith', 'jane@example.com', 'Jane', 'Smith', '9876543211'])
        
        return response