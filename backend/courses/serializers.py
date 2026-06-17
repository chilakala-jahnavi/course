from rest_framework import serializers
from .models import Course, CourseCategory


class BooleanFieldSerializer(serializers.BooleanField):
    """
    Custom BooleanField that accepts 'true'/'false' strings and converts them.
    """
    def to_internal_value(self, data):
        if isinstance(data, str):
            if data.lower() == 'true':
                return True
            elif data.lower() == 'false':
                return False
        return super().to_internal_value(data)


class CourseCategorySerializer(serializers.ModelSerializer):
    subcategories = serializers.SerializerMethodField()
    
    class Meta:
        model = CourseCategory
        fields = [
            'id', 'institution_id', 'category_code', 'category_name',
            'parent_category', 'subcategories', 'description',
            'display_order', 'is_active', 'created_at', 'created_by'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_subcategories(self, obj):
        if obj.subcategories.exists():
            return CourseCategorySerializer(obj.subcategories.filter(is_active=True), many=True).data
        return []


class CourseListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(read_only=True)
    fee_display = serializers.CharField(read_only=True)
    duration_display = serializers.SerializerMethodField()
    
    class Meta:
        model = Course
        fields = [
            'id', 'course_id', 'course_name', 'course_short_name',
            'category', 'category_name', 'difficulty_level', 'delivery_mode',
            'course_duration', 'duration_unit', 'duration_display',
            'course_fee', 'currency_code', 'fee_display',
            'course_status', 'is_featured'
        ]
    
    def get_duration_display(self, obj):
        if obj.course_duration and obj.duration_unit:
            unit_labels = {
                'HOUR': 'Hours',
                'DAY': 'Days',
                'WEEK': 'Weeks',
                'MONTH': 'Months'
            }
            label = unit_labels.get(obj.duration_unit, obj.duration_unit)
            if obj.duration_unit == 'MONTH' and obj.course_duration == 1:
                return f"{obj.course_duration} Month"
            elif obj.duration_unit == 'MONTH':
                return f"{obj.course_duration} Months"
            elif obj.course_duration == 1:
                singular_label = label.rstrip('s')
                return f"{obj.course_duration} {singular_label}"
            return f"{obj.course_duration} {label}"
        return 'Not specified'


class CourseSerializer(serializers.ModelSerializer):
    category_details = CourseCategorySerializer(source='category', read_only=True)
    category_name = serializers.CharField(read_only=True)
    fee_display = serializers.CharField(read_only=True)
    duration_display = serializers.SerializerMethodField()
    
    class Meta:
        model = Course
        fields = [
            'id', 'institution_id', 'course_id', 'course_code', 'course_name',
            'course_short_name', 'description', 'category', 'category_details',
            'category_name', 'difficulty_level', 'delivery_mode',
            'course_duration', 'duration_unit', 'duration_display',
            'course_fee', 'currency_code', 'fee_display',
            'course_status', 'has_certificate', 'has_exam', 'is_featured',
            'created_at', 'updated_at', 'created_by', 'updated_by'
        ]
        read_only_fields = ['id', 'course_id', 'course_code', 'created_at', 'updated_at']
    
    def get_duration_display(self, obj):
        if obj.course_duration and obj.duration_unit:
            unit_labels = {
                'HOUR': 'Hours',
                'DAY': 'Days',
                'WEEK': 'Weeks',
                'MONTH': 'Months'
            }
            label = unit_labels.get(obj.duration_unit, obj.duration_unit)
            if obj.duration_unit == 'MONTH' and obj.course_duration == 1:
                return f"{obj.course_duration} Month"
            elif obj.duration_unit == 'MONTH':
                return f"{obj.course_duration} Months"
            return f"{obj.course_duration} {label}"
        return 'Not specified'


class CourseCreateSerializer(serializers.Serializer):
    institution_id = serializers.CharField(max_length=20)
    course_name = serializers.CharField(max_length=200)
    course_short_name = serializers.CharField(required=False, allow_blank=True)
    category_id = serializers.IntegerField(required=False, allow_null=True)
    description = serializers.CharField(required=False, allow_blank=True)
    difficulty_level = serializers.ChoiceField(choices=Course.DIFFICULTY_LEVELS, default='BEGINNER')
    delivery_mode = serializers.ChoiceField(choices=Course.DELIVERY_MODES, default='ONLINE')
    course_duration = serializers.IntegerField(min_value=1, required=False, allow_null=True)
    duration_unit = serializers.ChoiceField(choices=Course.DURATION_UNITS, required=False, allow_null=True)
    course_fee = serializers.DecimalField(max_digits=12, decimal_places=2, default=0)
    currency_code = serializers.CharField(max_length=3, default='INR')
    course_status = serializers.ChoiceField(choices=Course.STATUS_CHOICES, default='ACTIVE')
    
    has_certificate = BooleanFieldSerializer(default=True)
    has_exam = BooleanFieldSerializer(default=True)
    is_featured = BooleanFieldSerializer(default=False)
    
    def validate_course_name(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError("Course name is required")
        return value.strip()


class CourseUpdateSerializer(serializers.Serializer):
    course_name = serializers.CharField(max_length=200, required=False)
    course_short_name = serializers.CharField(required=False, allow_blank=True)
    category_id = serializers.IntegerField(required=False, allow_null=True)
    description = serializers.CharField(required=False, allow_blank=True)
    difficulty_level = serializers.ChoiceField(choices=Course.DIFFICULTY_LEVELS, required=False)
    delivery_mode = serializers.ChoiceField(choices=Course.DELIVERY_MODES, required=False)
    course_duration = serializers.IntegerField(min_value=1, required=False, allow_null=True)
    duration_unit = serializers.ChoiceField(choices=Course.DURATION_UNITS, required=False, allow_null=True)
    course_fee = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    currency_code = serializers.CharField(max_length=3, required=False)
    course_status = serializers.ChoiceField(choices=Course.STATUS_CHOICES, required=False)
    has_certificate = BooleanFieldSerializer(required=False)
    has_exam = BooleanFieldSerializer(required=False)
    is_featured = BooleanFieldSerializer(required=False)


class CourseStatusSerializer(serializers.Serializer):
    course_status = serializers.ChoiceField(choices=Course.STATUS_CHOICES)