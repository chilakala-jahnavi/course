from django.contrib import admin
from .models import PapersMaster


@admin.register(PapersMaster)
class PapersMasterAdmin(admin.ModelAdmin):
    list_display = ['paper_id', 'paper_name', 'subject', 'paper_status']
    list_filter = ['paper_status', 'subject']
    search_fields = ['paper_id', 'paper_name']