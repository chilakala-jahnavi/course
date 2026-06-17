from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SubjectMasterViewSet

router = DefaultRouter()
router.register(r'', SubjectMasterViewSet)

urlpatterns = [
    path('', include(router.urls)),
]