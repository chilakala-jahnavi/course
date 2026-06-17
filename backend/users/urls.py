"""
Samcomm Platform — Users App URL Patterns

Implements the API contract from spec §8:
  POST  /api/v1/users/super-admin
  GET   /api/v1/validate/institution/<institution_id>
  POST  /api/v1/auth/token
  POST  /api/v1/auth/token/refresh
  POST  /api/v1/users/bulk-upload
  GET   /api/v1/users/upload-history
  GET   /api/v1/users/download-template
  GET   /api/v1/users
  POST  /api/v1/users/change-password
  GET   /api/v1/users/dashboard-stats
"""

"""
Samcomm Platform — Users App URL Patterns
"""

from django.urls import path
from .views import (
    SuperAdminCreateView,
    InstitutionIdCheckView,
    LoginView,
    TokenRefreshView,
    StudentRegistrationView,
    BulkUploadView,
    UploadHistoryView,
    DownloadTemplateView,
    UserListView,
    PasswordChangeView,
    DashboardStatsView,
    UserProfileView,
)

urlpatterns = [
    # Authentication
    path('auth/token', LoginView.as_view(), name='token-obtain'),
    path('auth/token/refresh', TokenRefreshView.as_view(), name='token-refresh'),
    
    # Super Admin
    path("users/super-admin", SuperAdminCreateView.as_view(), name="super-admin-create"),
    
    # Institution
    path("validate/institution/<str:institution_id>", InstitutionIdCheckView.as_view(), name="institution-id-check"),
    
    # Bulk Upload
    path("users/bulk-upload", BulkUploadView.as_view(), name="bulk-upload"),
    path("users/upload-history", UploadHistoryView.as_view(), name="upload-history"),
    path('users/download-template', DownloadTemplateView.as_view(), name='download-template'),
    
    # Users
    path("users", UserListView.as_view(), name="user-list"),
    path('users/me', UserProfileView.as_view(), name='user-profile'),
    path("users/change-password", PasswordChangeView.as_view(), name="change-password"),
    path("users/dashboard-stats", DashboardStatsView.as_view(), name="dashboard-stats"),
    
    # Student Registration
    path("auth/register-student", StudentRegistrationView.as_view(), name="register-student"),
]