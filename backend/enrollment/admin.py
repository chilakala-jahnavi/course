from django.contrib import admin
from .models import Institution, CourseMaster, Enrollment, PaymentVerificationLog


@admin.register(Institution)
class InstitutionAdmin(admin.ModelAdmin):
    list_display = ['institution_id', 'institution_name']
    search_fields = ['institution_id', 'institution_name']


@admin.register(CourseMaster)
class CourseMasterAdmin(admin.ModelAdmin):
    list_display = ['course_id', 'course_name', 'institution', 'course_status', 'course_fee']
    list_filter = ['course_status', 'institution']
    search_fields = ['course_id', 'course_name']


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ['enrollment_id', 'user', 'course', 'status', 'enrolled_at']
    list_filter = ['status', 'institution']
    search_fields = ['user__user_id', 'course__course_id']


@admin.register(PaymentVerificationLog)
class PaymentVerificationLogAdmin(admin.ModelAdmin):
    list_display = ['log_id', 'enrollment', 'old_status', 'new_status', 'changed_at']
    list_filter = ['old_status', 'new_status']
    search_fields = ['enrollment__enrollment_id']