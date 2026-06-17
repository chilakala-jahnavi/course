from django.contrib import admin
from .models import ChapterMaster


@admin.register(ChapterMaster)
class ChapterMasterAdmin(admin.ModelAdmin):
    list_display = ['chapter_id', 'chapter_name', 'paper', 'chapter_status']
    list_filter = ['chapter_status', 'paper']
    search_fields = ['chapter_id', 'chapter_name']