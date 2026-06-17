from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'categories', views.CourseCategoryViewSet, basename='course-categories')
router.register(r'courses', views.CourseViewSet, basename='courses')

urlpatterns = [
    path('', include(router.urls)),
    path('dashboard_stats/', views.dashboard_stats, name='dashboard-stats'),
]