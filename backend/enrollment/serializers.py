from rest_framework import serializers
from .models import Enrollment, PaymentVerificationLog


class EnrollmentSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.user_name', read_only=True)
    course_name = serializers.CharField(source='course.course_name', read_only=True)
    institution_name = serializers.CharField(source='institution.institution_name', read_only=True)
    
    class Meta:
        model = Enrollment
        fields = '__all__'
        read_only_fields = ['enrollment_id', 'enrolled_at']


class OperatorEnrollmentSerializer(serializers.ModelSerializer):
    course_name = serializers.CharField(source="course.course_name", read_only=True)
    course_fee = serializers.DecimalField(
        source="course.course_fee", max_digits=12, decimal_places=2, read_only=True
    )
    currency_code = serializers.CharField(source="course.currency_code", read_only=True)
    student_name = serializers.CharField(source="user.user_name", read_only=True)
    student_id = serializers.CharField(source="user.user_id", read_only=True)
    student_email = serializers.CharField(source="user.email_id", read_only=True)
    has_payment_proof = serializers.SerializerMethodField()

    class Meta:
        model = Enrollment
        fields = [
            "enrollment_id", "course_id", "course_name", "course_fee", "currency_code",
            "student_id", "student_name", "student_email",
            "status", "enrolled_at",
            "payment_reference_number", "bank_reference_number",
            "payment_date", "payment_uploaded_at", "has_payment_proof",
            "approved_at", "rejection_remarks",
        ]

    def get_has_payment_proof(self, obj):
        return bool(obj.payment_image)


class PaymentVerificationLogSerializer(serializers.ModelSerializer):
    changed_by_name = serializers.CharField(
        source="changed_by.user_name", read_only=True
    )

    class Meta:
        model = PaymentVerificationLog
        fields = [
            "log_id", "old_status", "new_status",
            "changed_by_name", "changed_at", "remarks",
        ]
        read_only_fields = ['log_id', 'changed_at']


class PaymentProofSerializer(serializers.Serializer):
    payment_reference_number = serializers.CharField(max_length=50)
    payment_date = serializers.DateField()
    transaction_image = serializers.ImageField(required=False)


class ApprovalSerializer(serializers.Serializer):
    ACTION_CHOICES = ["approve", "reject"]
    action = serializers.ChoiceField(choices=ACTION_CHOICES)
    bank_reference_number = serializers.CharField(
        max_length=50, required=False, allow_blank=True
    )
    remarks = serializers.CharField(required=False, allow_blank=True)

    def validate(self, data):
        if data["action"] == "approve" and not data.get("bank_reference_number"):
            raise serializers.ValidationError(
                {"bank_reference_number": "Bank reference number is required for approval."}
            )
        return data