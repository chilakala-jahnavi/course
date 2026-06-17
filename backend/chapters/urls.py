from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ChapterMasterViewSet

router = DefaultRouter()
router.register(r'', ChapterMasterViewSet)

urlpatterns = [
    path('', include(router.urls)),
]