"""
Samcomm Platform — User Model

Matches the Users table schema defined in the technical specification.
Uses a composite primary key (institution_id, user_id) as per spec.
"""

from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.utils import timezone
from django.contrib.auth.hashers import make_password, check_password


# ==================== User Designation Choices ====================

class UserDesignation(models.TextChoices):
    """User role/designation choices for the platform"""
    SUPER_ADMIN = "SUPER_ADMIN", "Super Admin"
    SYSTEM_ADMINISTRATOR = "SYSTEM_ADMINISTRATOR", "System Administrator"
    ADMIN = "ADMIN", "Admin"
    TEACHER = "TEACHER", "Teacher / Faculty"
    STAFF = "STAFF", "Staff"
    STUDENT = "STUDENT", "Student"
    ACCOUNTANT = "ACCOUNTANT", "Accountant"
    LIBRARIAN = "LIBRARIAN", "Librarian"
    COUNSELOR = "COUNSELOR", "Counselor"
    IT_SUPPORT = "IT_SUPPORT", "IT Support"


# ==================== User Manager ====================

class UserManager(BaseUserManager):
    """Custom user manager for the User model"""
    
    def create_user(self, user_id, email_id, password=None, **extra_fields):
        if not user_id:
            raise ValueError('User ID is required')
        if not email_id:
            raise ValueError('Email is required')
        
        email_id = self.normalize_email(email_id)
        user = self.model(user_id=user_id, email_id=email_id, **extra_fields)
        if password:
            user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, user_id, email_id, password=None, **extra_fields):
        extra_fields.setdefault('is_super_admin', True)
        extra_fields.setdefault('role', 'superadmin')
        extra_fields.setdefault('user_status', 'Active')
        extra_fields.setdefault('user_designation', UserDesignation.SUPER_ADMIN)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        
        return self.create_user(user_id, email_id, password, **extra_fields)


# ==================== User Model ====================

class User(AbstractBaseUser, PermissionsMixin):
    """
    Core user entity. Uses AutoField for PostgreSQL compatibility.
    """
    
    class UserStatus(models.TextChoices):
        ACTIVE = "Active", "Active"
        INACTIVE = "Inactive", "Inactive"
        LOCKED = "Locked", "Locked"
    
    class UserRole(models.TextChoices):
        SUPER_ADMIN = "superadmin", "Super Admin"
        ADMIN = "admin", "Admin"
        USER = "user", "User"

    # Primary Key - Using AutoField for PostgreSQL compatibility
    id = models.AutoField(primary_key=True)
    
    # User identification fields
    user_id = models.CharField(max_length=50, unique=True, help_text="Login ID")
    email_id = models.EmailField(max_length=255, unique=True)
    
    # Institution fields
    institution_id = models.CharField(max_length=50, db_index=True)
    institution_name = models.CharField(max_length=255)
    
    # Personal information
    user_name = models.CharField(max_length=255)
    user_designation = models.CharField(
        max_length=100, 
        choices=UserDesignation.choices, 
        blank=True, 
        null=True
    )
    mobile_number = models.CharField(max_length=15, blank=True, null=True)
    
    # Organizational fields
    branch_id = models.CharField(max_length=50, blank=True, null=True)
    branch_name = models.CharField(max_length=255, blank=True, null=True)
    department_id = models.CharField(max_length=50, blank=True, null=True)
    department_name = models.CharField(max_length=255, blank=True, null=True)
    
    # Role and permissions
    role = models.CharField(max_length=20, choices=UserRole.choices, default=UserRole.USER)
    is_super_admin = models.BooleanField(default=False)
    
    # Status fields
    user_status = models.CharField(max_length=20, choices=UserStatus.choices, default=UserStatus.ACTIVE)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    
    # Password management
    password_reset_flag = models.BooleanField(default=True)
    password_cr_date = models.DateTimeField(default=timezone.now)
    password_expiry_date = models.DateTimeField(null=True, blank=True)
    
    # Audit fields
    cr_by = models.CharField(max_length=50)
    cr_date_time = models.DateTimeField(default=timezone.now)
    mod_by = models.CharField(max_length=50, blank=True, null=True)
    mod_date_time = models.DateTimeField(null=True, blank=True)
    
    # Django required fields
    date_joined = models.DateTimeField(default=timezone.now)
    
    # Set up the manager
    objects = UserManager()
    
    # Set the username field
    USERNAME_FIELD = 'user_id'
    REQUIRED_FIELDS = ['email_id', 'institution_id', 'institution_name', 'user_name']

    class Meta:
        db_table = "users"
        unique_together = [("institution_id", "user_id")]
        indexes = [
            models.Index(fields=["institution_id"], name="idx_users_institution_id"),
            models.Index(fields=["email_id"], name="idx_users_email_id"),
            models.Index(fields=["user_status"], name="idx_users_status"),
            models.Index(fields=["role"], name="idx_users_role"),
            models.Index(fields=["user_designation"], name="idx_users_designation"),
        ]
        verbose_name = "User"
        verbose_name_plural = "Users"

    def __str__(self) -> str:
        return f"{self.institution_id}/{self.user_id} ({self.user_name})"
    
    def set_password(self, raw_password):
        """Set the user's password securely"""
        self.password = make_password(raw_password)
        self.password_reset_flag = False
        self.password_cr_date = timezone.now()
    
    def check_password(self, raw_password):
        """Check if the raw password matches the hashed password"""
        return check_password(raw_password, self.password)
    
    @property
    def username(self):
        """Compatibility property"""
        return self.user_id
    
    @property
    def email(self):
        """Compatibility property"""
        return self.email_id
    
    @property
    def first_name(self):
        """Extract first name from user_name"""
        parts = self.user_name.split()
        return parts[0] if parts else ""
    
    @property
    def last_name(self):
        """Extract last name from user_name"""
        parts = self.user_name.split()
        return parts[-1] if len(parts) > 1 else ""
    
    @property
    def phone_number(self):
        """Compatibility property"""
        return self.mobile_number
    
    def get_full_name(self):
        return self.user_name
    
    def get_short_name(self):
        return self.user_name.split()[0] if self.user_name else self.user_id


# ==================== Student Number Control ====================

class StudentNumberControl(models.Model):
    """
    Control table for generating STYYYYMMNNNNNN format student IDs safely.
    """
    id = models.AutoField(primary_key=True)
    year = models.IntegerField()
    month = models.IntegerField()
    last_number = models.IntegerField(default=0)
    
    # Direct student number storage
    student_number = models.CharField(max_length=50, unique=True, null=True, blank=True)
    is_used = models.BooleanField(default=False)
    assigned_to = models.ForeignKey(
        User, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='assigned_student_numbers'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "student_number_control"
        unique_together = [("year", "month")]
        indexes = [
            models.Index(fields=["year", "month"]),
            models.Index(fields=["student_number"]),
            models.Index(fields=["is_used"]),
        ]

    @classmethod
    def generate_next_id(cls) -> str:
        """Generate next student ID in format STYYYYMMNNNNNN"""
        from django.db import transaction
        now = timezone.now()
        year = now.year
        month = now.month

        with transaction.atomic():
            record, _ = cls.objects.select_for_update().get_or_create(
                year=year, month=month, defaults={"last_number": 0}
            )
            record.last_number += 1
            record.save()

            return f"ST{year}{month:02d}{record.last_number:06d}"

    def __str__(self):
        if self.student_number:
            return f"{self.student_number} - {'Used' if self.is_used else 'Available'}"
        return f"{self.year}-{self.month} - Last: {self.last_number}"


# ==================== Bulk Upload History ====================

class BulkUploadHistory(models.Model):
    """Track bulk upload operations"""
    
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    )
    
    id = models.AutoField(primary_key=True)
    admin_user = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name='bulk_uploads'
    )
    file_name = models.CharField(max_length=255)
    total_records = models.IntegerField()
    successful_records = models.IntegerField(default=0)
    failed_records = models.IntegerField(default=0)
    upload_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    error_log = models.JSONField(default=list, blank=True)
    institution_id = models.CharField(max_length=50, blank=True, null=True)
    
    class Meta:
        db_table = "bulk_upload_history"
        ordering = ['-upload_date']
        indexes = [
            models.Index(fields=['admin_user']),
            models.Index(fields=['upload_date']),
            models.Index(fields=['status']),
            models.Index(fields=['institution_id']),
        ]

    def __str__(self):
        return f"{self.file_name} - {self.upload_date}"