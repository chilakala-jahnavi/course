"""
Samcomm Platform — Django Admin Configuration

Custom admin interface for managing users, bulk uploads, and student numbers.
"""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import Group
from django.utils.translation import gettext_lazy as _
from django.utils.html import format_html
from .models import User, StudentNumberControl, BulkUploadHistory


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """
    Custom admin interface for User model.
    """
    
    # Fields to display in list view
    list_display = (
        'user_id',
        'user_name',
        'email_id',
        'institution_id',
        'role',
        'user_status',
        'is_active',
        'is_super_admin',
        'created_at_display',
    )
    
    # Filters in sidebar
    list_filter = (
        'role',
        'user_status',
        'is_super_admin',
        'is_active',
        'institution_id',
    )
    
    # Search fields
    search_fields = (
        'user_id',
        'user_name',
        'email_id',
        'mobile_number',
        'institution_id',
        'institution_name',
    )
    
    # Fields to show in detail view
    fieldsets = (
        (None, {
            'fields': ('user_id', 'password')
        }),
        (_('Personal Information'), {
            'fields': (
                'user_name',
                'user_designation',
                'email_id',
                'mobile_number',
            )
        }),
        (_('Institution Information'), {
            'fields': (
                'institution_id',
                'institution_name',
                'branch_id',
                'branch_name',
                'department_id',
                'department_name',
            ),
            'classes': ('wide',),
        }),
        (_('Permissions and Roles'), {
            'fields': (
                'role',
                'is_super_admin',
                'is_active',
                'is_staff',
                'is_superuser',
                'groups',
                'user_permissions',
            ),
            'classes': ('wide',),
        }),
        (_('Password Management'), {
            'fields': (
                'password_reset_flag',
                'password_cr_date',
                'password_expiry_date',
            ),
            'classes': ('collapse',),
        }),
        (_('Audit Trail'), {
            'fields': (
                'cr_by',
                'cr_date_time',
                'mod_by',
                'mod_date_time',
            ),
            'classes': ('collapse',),
        }),
        (_('Important Dates'), {
            'fields': (
                'last_login',
                'date_joined',
            ),
            'classes': ('collapse',),
        }),
    )
    
    # Fields for add user form
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'user_id',
                'user_name',
                'email_id',
                'password1',
                'password2',
                'institution_id',
                'institution_name',
                'role',
            ),
        }),
    )
    
    # Read-only fields
    readonly_fields = (
        'created_at_display',
        'cr_date_time',
        'date_joined',
        'last_login',
    )
    
    # Ordering
    ordering = ('-date_joined',)
    
    # List select related for performance
    list_select_related = True
    
    # Number of items per page
    list_per_page = 25
    
    # Date hierarchy
    date_hierarchy = 'date_joined'
    
    # Actions
    actions = ['activate_users', 'deactivate_users', 'reset_passwords']
    
    def created_at_display(self, obj):
        """Display formatted creation date"""
        return obj.cr_date_time.strftime('%Y-%m-%d %H:%M:%S') if obj.cr_date_time else '-'
    created_at_display.short_description = 'Created At'
    created_at_display.admin_order_field = 'cr_date_time'
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related()
    
    def save_model(self, request, obj, form, change):
        """Override save to set audit fields"""
        if not change:  # New object
            obj.cr_by = request.user.user_id
            obj.cr_date_time = timezone.now()
        else:  # Existing object
            obj.mod_by = request.user.user_id
            obj.mod_date_time = timezone.now()
        super().save_model(request, obj, form, change)
    
    def activate_users(self, request, queryset):
        """Bulk activate users"""
        updated = queryset.update(is_active=True, user_status='Active')
        self.message_user(request, f'{updated} users were successfully activated.')
    activate_users.short_description = 'Activate selected users'
    
    def deactivate_users(self, request, queryset):
        """Bulk deactivate users"""
        updated = queryset.update(is_active=False, user_status='Inactive')
        self.message_user(request, f'{updated} users were successfully deactivated.')
    deactivate_users.short_description = 'Deactivate selected users'
    
    def reset_passwords(self, request, queryset):
        """Bulk reset passwords for selected users"""
        for user in queryset:
            temp_password = f"{user.user_id}@temp123"
            user.set_password(temp_password)
            user.password_reset_flag = True
            user.save()
        self.message_user(request, f'Passwords reset for {queryset.count()} users.')
    reset_passwords.short_description = 'Reset passwords for selected users'


@admin.register(StudentNumberControl)
class StudentNumberControlAdmin(admin.ModelAdmin):
    """
    Admin interface for Student Number Control.
    """
    
    list_display = (
        'student_number',
        'year',
        'month',
        'last_number',
        'is_used',
        'assigned_to',
        'created_at',
    )
    
    list_filter = (
        'is_used',
        'year',
        'month',
        'created_at',
    )
    
    search_fields = (
        'student_number',
        'assigned_to__user_id',
        'assigned_to__user_name',
    )
    
    readonly_fields = (
        'year',
        'month',
        'last_number',
        'created_at',
    )
    
    fieldsets = (
        (None, {
            'fields': (
                'student_number',
                'is_used',
                'assigned_to',
            )
        }),
        (_('Generation Info'), {
            'fields': (
                'year',
                'month',
                'last_number',
                'created_at',
            ),
            'classes': ('collapse',),
        }),
    )
    
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Prevent manual addition - generated automatically"""
        return False


@admin.register(BulkUploadHistory)
class BulkUploadHistoryAdmin(admin.ModelAdmin):
    """
    Admin interface for Bulk Upload History.
    """
    
    list_display = (
        'file_name',
        'admin_user_display',
        'total_records',
        'successful_records',
        'failed_records',
        'upload_date',
        'status',
        'status_color',
    )
    
    list_filter = (
        'status',
        'upload_date',
        'institution_id',
    )
    
    search_fields = (
        'file_name',
        'admin_user__user_id',
        'admin_user__user_name',
        'institution_id',
        'error_log',
    )
    
    readonly_fields = (
        'id',
        'upload_date',
        'error_log_formatted',
        'success_rate',
    )
    
    fieldsets = (
        (None, {
            'fields': (
                'file_name',
                'admin_user',
                'institution_id',
            )
        }),
        (_('Upload Statistics'), {
            'fields': (
                'total_records',
                'successful_records',
                'failed_records',
                'success_rate',
                'status',
            ),
        }),
        (_('Error Details'), {
            'fields': (
                'error_log_formatted',
            ),
            'classes': ('wide',),
        }),
        (_('Metadata'), {
            'fields': (
                'id',
                'upload_date',
            ),
            'classes': ('collapse',),
        }),
    )
    
    list_per_page = 25
    date_hierarchy = 'upload_date'
    
    def admin_user_display(self, obj):
        """Display admin user info"""
        return f"{obj.admin_user.user_id} ({obj.admin_user.user_name})"
    admin_user_display.short_description = 'Admin User'
    admin_user_display.admin_order_field = 'admin_user__user_id'
    
    def status_color(self, obj):
        """Return colored status badge"""
        colors = {
            'pending': 'orange',
            'processing': 'blue',
            'completed': 'green',
            'failed': 'red',
        }
        color = colors.get(obj.status, 'gray')
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.status.upper()
        )
    status_color.short_description = 'Status'
    
    def success_rate(self, obj):
        """Calculate success rate percentage"""
        if obj.total_records == 0:
            return '0%'
        rate = (obj.successful_records / obj.total_records) * 100
        return f'{rate:.1f}%'
    success_rate.short_description = 'Success Rate'
    
    def error_log_formatted(self, obj):
        """Display error log in a readable format"""
        if not obj.error_log:
            return "No errors recorded."
        
        html = '<div style="background: #f8f9fa; padding: 10px; border-radius: 5px;">'
        for error in obj.error_log:
            html += f'<div style="margin-bottom: 15px; border-left: 3px solid #dc3545; padding-left: 10px;">'
            html += f'<strong>Row {error.get("row", "?")}</strong><br>'
            html += f'<span style="color: #666;">Data: {error.get("data", {})}</span><br>'
            html += f'<span style="color: #dc3545;">Errors: {", ".join(error.get("errors", []))}</span>'
            html += '</div>'
        html += '</div>'
        return format_html(html)
    error_log_formatted.short_description = 'Error Details'
    
    def has_add_permission(self, request):
        """Prevent manual addition - created automatically during upload"""
        return False
    
    def has_change_permission(self, request, obj=None):
        """Allow only status changes"""
        if obj:
            return False
        return True
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('admin_user')


# Customize admin site headers
admin.site.site_header = 'Samcomm Platform Administration'
admin.site.site_title = 'Samcomm Admin Portal'
admin.site.index_title = 'Welcome to Samcomm Platform Admin'


# Import timezone for audit fields
from django.utils import timezone