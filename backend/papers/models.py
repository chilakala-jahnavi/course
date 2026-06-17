from django.db import models
from enrollment.models import CourseMaster
from subjects.models import SubjectMaster


class PapersMaster(models.Model):
    p_id = models.BigAutoField(primary_key=True)
    course = models.ForeignKey(
        CourseMaster, on_delete=models.CASCADE, db_column="course_id", to_field="course_id"
    )
    subject = models.ForeignKey(
        SubjectMaster, on_delete=models.CASCADE, db_column="subject_id", to_field="subject_id"
    )
    paper_id = models.CharField(max_length=20, unique=True)
    paper_name = models.CharField(max_length=100)
    paper_short_name = models.CharField(max_length=20, blank=True)
    paper_remarks = models.CharField(max_length=500, blank=True)
    created_by = models.CharField(max_length=50, blank=True)
    created_date_time = models.DateTimeField(auto_now_add=True)
    modified_by = models.CharField(max_length=50, blank=True)
    modified_date_time = models.DateTimeField(null=True, blank=True)
    paper_status = models.CharField(max_length=20, default="Active")

    class Meta:
        db_table = "papers_master"

    def __str__(self):
        return f"{self.paper_id} - {self.paper_name}"