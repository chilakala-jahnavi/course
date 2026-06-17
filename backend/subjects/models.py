from django.db import models
from enrollment.models import Institution, CourseMaster


class SubjectMaster(models.Model):
    sm_id = models.BigAutoField(primary_key=True)
    institution = models.ForeignKey(
        Institution, on_delete=models.CASCADE, db_column="institution_id"
    )
    course = models.ForeignKey(
        CourseMaster, on_delete=models.CASCADE, db_column="course_id", to_field="course_id"
    )
    subject_id = models.CharField(max_length=20, unique=True)
    subject_name = models.CharField(max_length=50)
    subject_short_name = models.CharField(max_length=50, blank=True)
    subject_remarks = models.CharField(max_length=200, blank=True)
    subject_status = models.CharField(max_length=20, default="Active")
    cr_by = models.CharField(max_length=20)
    cr_date_time = models.DateTimeField(auto_now_add=True)
    mod_by = models.CharField(max_length=20, blank=True, null=True)
    mod_date_time = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "subject_master"
        unique_together = [["course", "subject_name"]]

    def __str__(self):
        return f"{self.subject_id} - {self.subject_name}"