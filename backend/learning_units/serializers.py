from rest_framework import serializers
from .models import LearningUnit  # Changed from LearningUnits to LearningUnit


class LearningUnitSerializer(serializers.ModelSerializer):
    course_name = serializers.CharField(source='course.course_name', read_only=True)
    subject_name = serializers.CharField(source='subject.subject_name', read_only=True)
    chapter_name = serializers.CharField(source='chapter.chapter_name', read_only=True)
    
    class Meta:
        model = LearningUnit
        fields = '__all__'
        read_only_fields = ['lu_id', 'created_at', 'modified_at']


class LearningUnitCreateSerializer(serializers.Serializer):
    learning_unit_id = serializers.CharField(max_length=50)
    lu_caption = serializers.CharField(max_length=200)
    lu_type = serializers.CharField(max_length=20, default='TEXT')
    lu_mediatype = serializers.CharField(required=False, allow_null=True)
    lu_file_name = serializers.CharField(required=False, allow_blank=True)
    lu_file_location = serializers.CharField(required=False, allow_blank=True)
    lu_duration = serializers.IntegerField(required=False, allow_null=True)
    lu_preview_flag = serializers.CharField(default='NO')
    lu_status = serializers.CharField(default='ACTIVE')
    course_id = serializers.CharField(required=False, allow_null=True)
    subject_id = serializers.CharField(required=False, allow_null=True)
    chapter_id = serializers.CharField(required=False, allow_null=True)