from django.db import models
from users.models import User
from enrollment.models import CourseMaster
from subjects.models import SubjectMaster
from chapters.models import ChapterMaster


class LearningUnit(models.Model):
    LU_TYPE_CHOICES = [
        ("pdf", "PDF"), ("mp3", "MP3"), ("mp4", "MP4"),
        ("png", "PNG"), ("jpeg", "JPEG"),
    ]
    LU_MEDIA_CHOICES = [("File", "File"), ("video", "Video"), ("audio", "Audio")]
    PREVIEW_CHOICES = [("YES", "Yes"), ("NO", "No")]
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('INACTIVE', 'Inactive'),
        ('DRAFT', 'Draft'),
    ]

    lu_id = models.AutoField(primary_key=True)
    learning_unit_id = models.CharField(max_length=50, unique=True, db_index=True)
    lu_caption = models.CharField(max_length=200)
    lu_type = models.CharField(max_length=20, choices=LU_TYPE_CHOICES, default='TEXT')
    lu_mediatype = models.CharField(max_length=20, choices=LU_MEDIA_CHOICES, blank=True, null=True)
    lu_file_name = models.CharField(max_length=200, blank=True, null=True)
    lu_file_location = models.CharField(max_length=500, blank=True, null=True)
    lu_duration = models.IntegerField(null=True, blank=True)
    lu_preview_flag = models.CharField(max_length=10, choices=PREVIEW_CHOICES, default='NO')
    lu_status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')

    course = models.ForeignKey(
        CourseMaster, on_delete=models.CASCADE,
        db_column="course_id", to_field="course_id",
        null=True, blank=True, related_name="learning_units"
    )
    subject = models.ForeignKey(
        SubjectMaster, on_delete=models.CASCADE,
        db_column="subject_id", to_field="subject_id",
        null=True, blank=True, related_name="learning_units"
    )
    chapter = models.ForeignKey(
        ChapterMaster, on_delete=models.CASCADE,
        db_column="chapter_id", to_field="chapter_id",
        null=True, blank=True, related_name="learning_units"
    )

    created_by = models.CharField(max_length=50, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    modified_by = models.CharField(max_length=50, blank=True, null=True)
    modified_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'learning_units'
        ordering = ['lu_id']
        indexes = [
            models.Index(fields=['course_id', 'subject_id', 'chapter_id']),
            models.Index(fields=['learning_unit_id']),
            models.Index(fields=['lu_status']),
            models.Index(fields=['lu_type']),
        ]

    def __str__(self):
        return f"{self.learning_unit_id} - {self.lu_caption}"