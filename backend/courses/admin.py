from django.contrib import admin
from django.utils.html import format_html
from .models import Course, CourseCategory


@admin.register(CourseCategory)
class CourseCategoryAdmin(admin.ModelAdmin):
    list_display = ['category_code', 'category_name', 'parent_category', 'display_order', 'is_active']
    list_filter = ['is_active', 'parent_category']
    search_fields = ['category_code', 'category_name']
    list_editable = ['display_order', 'is_active']


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ['course_id', 'course_name', 'category_display', 'course_fee_display', 'course_status', 'is_featured']
    list_filter = ['course_status', 'difficulty_level', 'delivery_mode', 'is_featured']
    search_fields = ['course_id', 'course_name', 'course_short_name']
    
    # Remove 'course_code' from readonly_fields
    readonly_fields = ['course_id', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('institution_id', 'course_id', 'course_name', 'course_short_name', 'category')
        }),
        ('Course Details', {
            'fields': ('description', 'difficulty_level', 'delivery_mode')
        }),
        ('Duration', {
            'fields': ('course_duration', 'duration_unit')
        }),
        ('Financial', {
            'fields': ('course_fee', 'currency_code')
        }),
        ('Features', {
            'fields': ('has_certificate', 'has_exam', 'is_featured')
        }),
        ('Status', {
            'fields': ('course_status',)
        }),
    )
    
    def category_display(self, obj):
        return obj.category.category_name if obj.category else '-'
    category_display.short_description = 'Category'
    
    def course_fee_display(self, obj):
        return f"{obj.currency_code} {obj.course_fee:,.2f}"
    course_fee_display.short_description = 'Fee'