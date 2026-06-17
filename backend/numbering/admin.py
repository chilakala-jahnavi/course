from django.contrib import admin
from django.urls import reverse
from django.utils.html import format_html
from .models import NumPatMast, NumPatDetails, NumPatSeq, NumGenLog


@admin.register(NumPatMast)
class NumPatMastAdmin(admin.ModelAdmin):
    list_display = [
        'num_pat_id', 'pattern_name', 'institution_id', 'status_colored', 
        'sequence_range', 'token_count', 'modified_datetime'
    ]
    list_filter = ['status', 'institution_id', 'created_datetime']
    search_fields = ['num_pat_id', 'pattern_name', 'remarks', 'institution_id']
    readonly_fields = ['created_datetime', 'modified_datetime', 'created_by', 'modified_by']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('institution_id', 'num_pat_id', 'pattern_name', 'remarks')
        }),
        ('Sequence Configuration', {
            'fields': (('seq_start', 'seq_end'), 'seq_step', 'status')
        }),
        ('Audit Information', {
            'fields': ('created_by', 'created_datetime', 'modified_by', 'modified_datetime'),
            'classes': ('collapse',)
        }),
    )
    
    actions = ['activate_patterns', 'deactivate_patterns']
    
    def status_colored(self, obj):
        colors = {'ACTIVE': 'green', 'INACTIVE': 'orange', 'DELETED': 'red'}
        color = colors.get(obj.status, 'gray')
        return format_html('<span style="color: {}; font-weight: bold;">{}</span>', color, obj.status)
    status_colored.short_description = 'Status'
    
    def sequence_range(self, obj):
        return format_html('{} → {} (step: {})', obj.seq_start, obj.seq_end, obj.seq_step)
    sequence_range.short_description = 'Sequence Range'
    
    def token_count(self, obj):
        count = NumPatDetails.objects.filter(num_pat_id=obj.num_pat_id).count()
        return format_html('<a href="/admin/numbering/numpatdetails/?num_pat_id={}">{}</a>', obj.num_pat_id, count)
    token_count.short_description = 'Tokens'
    
    def save_model(self, request, obj, form, change):
        if not change:
            obj.created_by = request.user.username
        obj.modified_by = request.user.username
        super().save_model(request, obj, form, change)
    
    def activate_patterns(self, request, queryset):
        updated = queryset.update(status='ACTIVE')
        self.message_user(request, f'{updated} pattern(s) activated.')
    activate_patterns.short_description = 'Activate selected patterns'
    
    def deactivate_patterns(self, request, queryset):
        updated = queryset.update(status='INACTIVE')
        self.message_user(request, f'{updated} pattern(s) deactivated.')
    deactivate_patterns.short_description = 'Deactivate selected patterns'


@admin.register(NumPatDetails)
class NumPatDetailsAdmin(admin.ModelAdmin):
    list_display = ['num_pat_link', 'institution_id', 'token_order', 'token_id', 'token_value', 'seq_length', 'reset_policy']
    list_filter = ['token_id', 'reset_policy', 'institution_id']
    search_fields = ['num_pat_id', 'token_value']
    
    def num_pat_link(self, obj):
        url = reverse('admin:numbering_numpatmast_change', args=[obj.num_pat_id])
        return format_html('<a href="{}">{}</a>', url, obj.num_pat_id)
    num_pat_link.short_description = 'Pattern ID'


@admin.register(NumPatSeq)
class NumPatSeqAdmin(admin.ModelAdmin):
    list_display = ['num_pat_link', 'institution_id', 'period_key', 'last_number', 'progress_bar']
    list_filter = ['institution_id', 'period_key']
    search_fields = ['num_pat_id', 'institution_id', 'period_key']
    readonly_fields = ['institution_id', 'num_pat_id', 'period_key', 'last_number']
    actions = ['reset_selected_sequences']
    
    def num_pat_link(self, obj):
        try:
            url = reverse('admin:numbering_numpatmast_change', args=[obj.num_pat_id])
            return format_html('<a href="{}">{}</a>', url, obj.num_pat_id)
        except:
            return obj.num_pat_id
    num_pat_link.short_description = 'Pattern ID'
    
    def progress_bar(self, obj):
        try:
            pattern = NumPatMast.objects.get(num_pat_id=obj.num_pat_id)
            total = pattern.seq_end - pattern.seq_start
            used = obj.last_number - pattern.seq_start
            percentage = min(100, int((used / total) * 100)) if total > 0 else 0
            color = '#28a745' if percentage < 70 else '#ffc107' if percentage < 90 else '#dc3545'
            return format_html(
                '<div style="background-color: #e9ecef; border-radius: 10px; overflow: hidden; width: 150px;">'
                '<div style="background-color: {}; width: {}%; padding: 2px 0; text-align: center; '
                'color: white; font-size: 10px;">{}%</div></div>',
                color, percentage, percentage
            )
        except:
            return '—'
    progress_bar.short_description = 'Usage'
    
    def reset_selected_sequences(self, request, queryset):
        reset_count = 0
        for seq in queryset:
            try:
                pattern = NumPatMast.objects.get(num_pat_id=seq.num_pat_id)
                seq.last_number = pattern.seq_start - pattern.seq_step
                seq.save()
                reset_count += 1
            except:
                continue
        self.message_user(request, f'{reset_count} sequence(s) reset successfully.')
    reset_selected_sequences.short_description = 'Reset selected sequences'
    
    def has_add_permission(self, request):
        return False


@admin.register(NumGenLog)
class NumGenLogAdmin(admin.ModelAdmin):
    list_display = ['generated_number', 'num_pat_link', 'institution_id', 'period_key', 'generated_datetime', 'generated_by']
    list_filter = ['institution_id', 'period_key', 'num_pat_id']
    search_fields = ['generated_number', 'num_pat_id']
    readonly_fields = ['institution_id', 'num_pat_id', 'generated_number', 'period_key', 'context_data', 'generated_by', 'generated_datetime']
    
    def num_pat_link(self, obj):
        try:
            url = reverse('admin:numbering_numpatmast_change', args=[obj.num_pat_id])
            return format_html('<a href="{}">{}</a>', url, obj.num_pat_id)
        except:
            return obj.num_pat_id
    num_pat_link.short_description = 'Pattern ID'
    
    def has_add_permission(self, request):
        return False
    
    def has_change_permission(self, request, obj=None):
        return False


admin.site.site_header = 'Numbering Pattern System Administration'