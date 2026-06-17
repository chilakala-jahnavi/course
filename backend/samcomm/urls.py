from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/', include('users.urls')),
    path('api/enrollment/', include('enrollment.urls')),
    path('api/courses/', include('courses.urls')),
    path('api/subjects/', include('subjects.urls')),
    path('api/papers/', include('papers.urls')),
    path('api/chapters/', include('chapters.urls')),
    path('api/learning-units/', include('learning_units.urls')),
    path('api/numbering/', include('numbering.urls')),
]