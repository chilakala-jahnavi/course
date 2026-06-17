from django.db import models
from users.models import User
from enrollment.models import Institution, CourseMaster
from subjects.models import SubjectMaster
from papers.models import PapersMaster


class ChapterMaster(models.Model):
    paper_key = models.BigAutoField(primary_key=True)
    institution = models.ForeignKey(
        Institution, on_delete=models.CASCADE, db_column="institution_id"
    )
    course = models.ForeignKey(
        CourseMaster, on_delete=models.CASCADE, db_column="course_id", to_field="course_id"
    )
    subject = models.ForeignKey(
        SubjectMaster, on_delete=models.CASCADE, db_column="subject_id", to_field="subject_id"
    )
    paper = models.ForeignKey(
        PapersMaster, on_delete=models.CASCADE, db_column="paper_id", to_field="paper_id"
    )
    chapter_id = models.CharField(max_length=20, unique=True)
    chapter_name = models.CharField(max_length=60)
    chapter_short_name = models.CharField(max_length=50, blank=True)
    chapter_status = models.CharField(max_length=20, default="Active")
    cr_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="chapters_created",
        db_column="cr_by"
    )
    cr_date_time = models.DateTimeField(auto_now_add=True)
    mod_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name="chapters_modified",
        db_column="mod_by"
    )
    mod_date_time = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "chapter_mast"

    def __str__(self):
        return f"{self.chapter_id} - {self.chapter_name}"