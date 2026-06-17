from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PapersMasterViewSet

router = DefaultRouter()
router.register(r'', PapersMasterViewSet)

urlpatterns = [
    path('', include(router.urls)),
]