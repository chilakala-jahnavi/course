from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LearningUnitsViewSet

router = DefaultRouter()
router.register(r'units', LearningUnitsViewSet, basename='learning-units')

urlpatterns = [
    path('', include(router.urls)),
]