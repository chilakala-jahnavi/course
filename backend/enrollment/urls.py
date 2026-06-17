from django.urls import path
from .views import (
    EnrollView,
    MyEnrollmentsView,
    UploadPaymentProofView,
    OperatorPendingView,
    OperatorAllEnrollmentsView,
    OperatorApproveView,
    EnrollmentStatsView,
    RecentEnrollmentsView,
)

urlpatterns = [
    # Student enrollment
    path('enrollments/enroll/', EnrollView.as_view(), name='enroll'),
    path('enrollments/my/', MyEnrollmentsView.as_view(), name='my-enrollments'),
    path('enrollments/<int:enrollment_id>/upload-payment/', UploadPaymentProofView.as_view(), name='upload-payment'),
    
    # Operator endpoints
    path('operator/enrollments/pending/', OperatorPendingView.as_view(), name='pending-enrollments'),
    path('operator/enrollments/all/', OperatorAllEnrollmentsView.as_view(), name='all-enrollments'),
    path('operator/enrollments/<int:enrollment_id>/approve/', OperatorApproveView.as_view(), name='approve-enrollment'),
    
    # Stats endpoints
    path('stats/', EnrollmentStatsView.as_view(), name='enrollment-stats'),
    path('recent/', RecentEnrollmentsView.as_view(), name='recent-enrollments'),
]