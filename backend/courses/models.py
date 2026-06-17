from django.db import models
from django.core.validators import MinValueValidator
from datetime import datetime

class CourseCategory(models.Model):
    id = models.BigAutoField(primary_key=True)
    institution_id = models.CharField(max_length=20, db_index=True)
    category_code = models.CharField(max_length=20, unique=True)
    category_name = models.CharField(max_length=100)
    parent_category = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='subcategories')
    description = models.TextField(blank=True, null=True)
    display_order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.CharField(max_length=50)
    updated_at = models.DateTimeField(auto_now=True)
    updated_by = models.CharField(max_length=50, blank=True, null=True)
    
    class Meta:
        db_table = 'course_category_master'
        ordering = ['display_order', 'category_name']
    
    def __str__(self):
        return f"{self.category_code} - {self.category_name}"


class Course(models.Model):
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('ACTIVE', 'Active'),
        ('INACTIVE', 'Inactive'),
    ]
    
    DURATION_UNITS = [
        ('HOUR', 'Hours'),
        ('DAY', 'Days'),
        ('WEEK', 'Weeks'),
        ('MONTH', 'Months'),
    ]
    
    DIFFICULTY_LEVELS = [
        ('BEGINNER', 'Beginner'),
        ('INTERMEDIATE', 'Intermediate'),
        ('ADVANCED', 'Advanced'),
    ]
    
    DELIVERY_MODES = [
        ('ONLINE', 'Online'),
        ('OFFLINE', 'Offline'),
        ('HYBRID', 'Hybrid'),
    ]
    
    TIME_LIMIT_CHOICES = [
        ('YES', 'Yes'),
        ('NO', 'No'),
    ]
    
    id = models.BigAutoField(primary_key=True)
    institution_id = models.CharField(max_length=20, db_index=True)
    category = models.ForeignKey(CourseCategory, on_delete=models.SET_NULL, null=True, blank=True, related_name='courses')
    created_by = models.CharField(max_length=50, blank=True, null=True)
    updated_by = models.CharField(max_length=50, blank=True, null=True)
    
    course_id = models.CharField(max_length=30, unique=True, db_index=True, blank=True)
    course_code = models.CharField(max_length=20, unique=True, db_index=True, blank=True)
    course_name = models.CharField(max_length=200, db_index=True)
    course_short_name = models.CharField(max_length=50, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    
    difficulty_level = models.CharField(max_length=20, choices=DIFFICULTY_LEVELS, default='BEGINNER')
    delivery_mode = models.CharField(max_length=20, choices=DELIVERY_MODES, default='ONLINE')
    
    course_time_limit = models.CharField(max_length=10, choices=TIME_LIMIT_CHOICES, default='NO')
    course_duration = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(1)])
    duration_unit = models.CharField(max_length=20, choices=DURATION_UNITS, blank=True, null=True)
    
    course_fee = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    currency_code = models.CharField(max_length=3, default='INR')
    
    course_status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    
    has_certificate = models.BooleanField(default=True)
    has_exam = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'courses_course_master'
        ordering = ['-created_at']
    
    def save(self, *args, **kwargs):
        from datetime import datetime
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S%f')[:-3]
        
        if not self.course_id:
            self.course_id = f"CRS{timestamp}"
        
        if not self.course_code:
            self.course_code = self.course_id
        
        super().save(*args, **kwargs)
    
    @property
    def category_name(self):
        return self.category.category_name if self.category else ''
    
    @property
    def fee_display(self):
        return f"{self.currency_code} {self.course_fee:,.2f}"
    
    def __str__(self):
        return f"{self.course_id} - {self.course_name}"