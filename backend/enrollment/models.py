import uuid
from django.db import models
from users.models import User


# ── Institution ───────────────────────────────────────────────────────────────
class Institution(models.Model):
    institution_id = models.CharField(primary_key=True, max_length=20)
    institution_name = models.CharField(max_length=200)

    class Meta:
        db_table = "institutions"

    def __str__(self):
        return self.institution_name


# ── Course Master ─────────────────────────────────────────────────────────────
class CourseMaster(models.Model):
    DURATION_UNIT_CHOICES = [
        ("DAY", "Day"), ("WEEK", "Week"), ("MONTH", "Month"),
    ]
    STATUS_CHOICES = [
        ("ACTIVE", "Active"), ("INACTIVE", "Inactive"), ("DRAFT", "Draft"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    institution = models.ForeignKey(
        Institution, on_delete=models.CASCADE, db_column="institution_id"
    )
    course_id = models.CharField(max_length=30, unique=True)
    course_name = models.CharField(max_length=200)
    course_short_name = models.CharField(max_length=50, blank=True)
    course_category = models.CharField(max_length=100, blank=True)
    course_time_limit = models.CharField(max_length=10, blank=True)
    course_duration = models.IntegerField(null=True, blank=True)
    duration_unit = models.CharField(max_length=20, choices=DURATION_UNIT_CHOICES, blank=True)
    course_fee = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    currency_code = models.CharField(max_length=3, default="INR")
    course_status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="ACTIVE")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.CharField(max_length=50, blank=True)

    class Meta:
        db_table = "course_master"

    @property
    def is_free(self):
        return self.course_fee == 0

    def __str__(self):
        return f"{self.course_id} — {self.course_name}"


# ── Enrollment ────────────────────────────────────────────────────────────────
class Enrollment(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("for_approval", "For Approval"),
        ("active", "Active"),
        ("completed", "Completed"),
        ("rejected", "Rejected"),
        ("cancelled", "Cancelled"),
    ]

    enrollment_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, db_column="user_id", related_name="enrollments"
    )
    course = models.ForeignKey(
        CourseMaster, on_delete=models.CASCADE,
        db_column="course_id", to_field="course_id"
    )
    institution = models.ForeignKey(
        Institution, on_delete=models.CASCADE, db_column="institution_id"
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    enrolled_at = models.DateTimeField(auto_now_add=True)

    payment_reference_number = models.CharField(max_length=50, null=True, blank=True)
    bank_reference_number = models.CharField(max_length=50, null=True, blank=True)
    payment_date = models.DateField(null=True, blank=True)
    payment_image = models.ImageField(upload_to="payments/", null=True, blank=True)
    payment_uploaded_at = models.DateTimeField(null=True, blank=True)

    approved_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="approved_enrollments", db_column="approved_by"
    )
    approved_at = models.DateTimeField(null=True, blank=True)
    rejection_remarks = models.TextField(blank=True)

    class Meta:
        db_table = "enrollments"
        unique_together = [["user", "course"]]

    def __str__(self):
        return f"Enrollment#{self.enrollment_id} {self.user.user_id} → {self.course.course_id} [{self.status}]"


# ── Payment Verification Audit Log ───────────────────────────────────────────
class PaymentVerificationLog(models.Model):
    log_id = models.AutoField(primary_key=True)
    enrollment = models.ForeignKey(
        Enrollment, on_delete=models.CASCADE, related_name="logs"
    )
    institution = models.ForeignKey(
        Institution, on_delete=models.CASCADE, db_column="institution_id"
    )
    old_status = models.CharField(max_length=20, blank=True)
    new_status = models.CharField(max_length=20)
    changed_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, db_column="changed_by"
    )
    changed_at = models.DateTimeField(auto_now_add=True)
    remarks = models.TextField(blank=True)

    class Meta:
        db_table = "payment_verification_log"

    def __str__(self):
        return f"Log#{self.log_id} enrollment={self.enrollment.enrollment_id} {self.old_status}→{self.new_status}"