from django.contrib import admin
from .models import LearningUnit


@admin.register(LearningUnit)
class LearningUnitAdmin(admin.ModelAdmin):
    list_display = ['learning_unit_id', 'lu_caption', 'lu_type', 'lu_status']
    list_filter = ['lu_type', 'lu_status']
    search_fields = ['learning_unit_id', 'lu_caption']