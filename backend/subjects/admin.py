from django.contrib import admin
from .models import SubjectMaster


@admin.register(SubjectMaster)
class SubjectMasterAdmin(admin.ModelAdmin):
    list_display = ['subject_id', 'subject_name', 'course', 'subject_status']
    list_filter = ['subject_status', 'course']
    search_fields = ['subject_id', 'subject_name']