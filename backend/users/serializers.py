"""
Samcomm Platform — User Serializers

All validation from the spec is re-enforced here on the server side.
Never trust the client — frontend validation is UX only.
"""

import re
from django.contrib.auth.hashers import make_password, check_password
from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User, StudentNumberControl, BulkUploadHistory


# ── Regex Constants ───────────────────────────────────────────────────────────

INSTITUTION_ID_RE = re.compile(r"^[A-Za-z0-9]+$")
MOBILE_RE = re.compile(r"^[0-9]{10,15}$")
PASSWORD_UPPERCASE_RE = re.compile(r"[A-Z]")
PASSWORD_SPECIAL_RE = re.compile(r"[!@#$%^&*()_+\-=\[\]{};':\"\\|,.<>\/?]")


# ── User Serializers ──────────────────────────────────────────────────────────

class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model - read/write"""
    full_name = serializers.SerializerMethodField()
    role_display = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id', 'user_id', 'email_id', 'user_name', 'user_designation',
            'mobile_number', 'institution_id', 'institution_name', 'user_status',
            'is_active', 'is_super_admin', 'role', 'role_display', 'full_name',
            'date_joined', 'last_login', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user_id', 'date_joined', 'last_login', 'created_at', 'updated_at']
    
    def get_full_name(self, obj):
        return obj.user_name
    
    def get_role_display(self, obj):
        return dict(User.UserRole.choices).get(obj.role, obj.role)


class UserListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing users"""
    full_name = serializers.CharField(source='user_name', read_only=True)
    email = serializers.EmailField(source='email_id', read_only=True)
    
    class Meta:
        model = User
        fields = [
            'user_id', 'full_name', 'email', 'mobile_number',
            'user_designation', 'user_status', 'institution_id'
        ]


# ── Super Admin Creation Serializer ───────────────────────────────────────────

class SuperAdminCreateSerializer(serializers.Serializer):
    institution_id = serializers.CharField(max_length=50)
    institution_name = serializers.CharField(max_length=255)
    user_name = serializers.CharField(max_length=255)
    user_designation = serializers.CharField(max_length=100, required=False, allow_blank=True)
    mobile_number = serializers.CharField(max_length=15, required=False, allow_blank=True)
    email_id = serializers.EmailField(max_length=255)
    password = serializers.CharField(write_only=True, min_length=8, max_length=20)
    confirm_password = serializers.CharField(write_only=True)

    def validate_institution_id(self, value):
        value = value.strip().upper()
        if not INSTITUTION_ID_RE.match(value):
            raise serializers.ValidationError("Institution ID must be alphanumeric.")
        if User.objects.filter(institution_id=value).exists():
            raise serializers.ValidationError("Institution ID already exists.")
        return value

    def validate_mobile_number(self, value):
        if value and not MOBILE_RE.match(value):
            raise serializers.ValidationError("Mobile number must be 10–15 digits.")
        return value

    def validate_password(self, value):
        if not PASSWORD_UPPERCASE_RE.search(value):
            raise serializers.ValidationError("Password must contain at least one uppercase letter.")
        if not PASSWORD_SPECIAL_RE.search(value):
            raise serializers.ValidationError("Password must contain at least one special character.")
        return value

    def validate(self, attrs):
        if attrs.get("password") != attrs.get("confirm_password"):
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop("confirm_password")
        raw_password = validated_data.pop("password")
        now = timezone.now()

        user = User.objects.create(
            institution_id=validated_data["institution_id"],
            institution_name=validated_data["institution_name"],
            user_id="superadmin",
            user_name=validated_data["user_name"],
            user_designation=validated_data.get("user_designation", ""),
            mobile_number=validated_data.get("mobile_number", ""),
            email_id=validated_data["email_id"],
            password="",
            is_super_admin=True,
            role="superadmin",
            password_reset_flag=True,
            password_cr_date=now,
            cr_by="SYSTEM",
            cr_date_time=now,
            user_status="Active",
        )
        user.set_password(raw_password)
        user.save(update_fields=["password"])
        return user


class SuperAdminResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["institution_id", "user_id", "user_name", "email_id", "mobile_number", "user_status"]
        read_only_fields = fields


class InstitutionIdCheckSerializer(serializers.Serializer):
    institution_id = serializers.CharField(max_length=50)

    def validate_institution_id(self, value):
        value = value.strip().upper()
        if not INSTITUTION_ID_RE.match(value):
            raise serializers.ValidationError("Institution ID must be alphanumeric.")
        return value


# ── Custom JWT Serializer ─────────────────────────────────────────────────────

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = 'user_id'

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['user_id'] = serializers.CharField()
        self.fields['password'] = serializers.CharField()
        self.fields['institution_id'] = serializers.CharField(required=False, allow_blank=True)
        self.fields.pop('username', None)

    def validate(self, attrs):
        user_id = attrs.get('user_id')
        password = attrs.get('password')
        institution_id = attrs.get('institution_id', '')

        try:
            if institution_id:
                user = User.objects.get(user_id=user_id, institution_id=institution_id, user_status='Active')
            else:
                user = User.objects.get(user_id=user_id, user_status='Active')
        except User.DoesNotExist:
            raise serializers.ValidationError('Invalid credentials')
        except User.MultipleObjectsReturned:
            raise serializers.ValidationError('Multiple accounts found. Please provide Institution ID.')

        if not user.check_password(password):
            raise serializers.ValidationError('Invalid credentials')

        refresh = RefreshToken.for_user(user)

        return {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'force_password_change': user.password_reset_flag,
            'user': {
                'user_id': user.user_id,
                'user_name': user.user_name,
                'email_id': user.email_id,
                'institution_id': user.institution_id,
                'is_super_admin': user.is_super_admin,
                'role': user.role
            }
        }


# ── Student Registration Serializer ──────────────────────────────────────────

class StudentRegistrationSerializer(serializers.Serializer):
    student_name = serializers.CharField(max_length=255)
    email = serializers.EmailField(max_length=255)
    mobile = serializers.CharField(max_length=15)
    password = serializers.CharField(write_only=True, min_length=8, max_length=20)
    confirm_password = serializers.CharField(write_only=True)

    def validate_mobile(self, value):
        if not MOBILE_RE.match(value):
            raise serializers.ValidationError("Mobile number must be 10–15 digits.")
        if User.objects.filter(mobile_number=value).exists():
            raise serializers.ValidationError("Mobile number is already registered.")
        return value

    def validate_email(self, value):
        if User.objects.filter(email_id=value).exists():
            raise serializers.ValidationError("Email is already registered.")
        return value

    def validate_password(self, value):
        if not PASSWORD_UPPERCASE_RE.search(value):
            raise serializers.ValidationError("Password must contain at least one uppercase letter.")
        if not PASSWORD_SPECIAL_RE.search(value):
            raise serializers.ValidationError("Password must contain at least one special character.")
        return value

    def validate(self, attrs):
        if attrs.get("password") != attrs.get("confirm_password"):
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        admin = User.objects.filter(is_super_admin=True).first()
        institution_id = admin.institution_id if admin else "DEFAULT"
        institution_name = admin.institution_name if admin else "Default Institution"

        student_id = StudentNumberControl.generate_next_id()
        now = timezone.now()

        validated_data.pop("confirm_password")
        raw_password = validated_data.pop("password")

        user = User.objects.create(
            institution_id=institution_id,
            institution_name=institution_name,
            user_id=student_id,
            user_name=validated_data["student_name"],
            user_designation="STUDENT",
            mobile_number=validated_data["mobile"],
            email_id=validated_data["email"],
            password="",
            is_super_admin=False,
            role="user",
            password_reset_flag=True,
            password_cr_date=now,
            cr_by="SYSTEM",
            cr_date_time=now,
            user_status="Active",
        )
        user.set_password(raw_password)
        user.save(update_fields=["password"])
        return user


# ── Bulk Upload Serializers ───────────────────────────────────────────────────

class BulkUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    
    def validate_file(self, value):
        max_size = 10 * 1024 * 1024
        if value.size > max_size:
            raise serializers.ValidationError("File size too large. Max 10MB allowed.")
        
        file_extension = value.name.split('.')[-1].lower()
        if file_extension not in ['csv', 'xlsx', 'xls']:
            raise serializers.ValidationError("Invalid file format. Use CSV or Excel files only.")
        
        return value


class BulkUploadHistorySerializer(serializers.ModelSerializer):
    admin_username = serializers.CharField(source='admin_user.user_id', read_only=True)
    admin_name = serializers.CharField(source='admin_user.user_name', read_only=True)
    
    class Meta:
        model = BulkUploadHistory
        fields = [
            'id', 'admin_username', 'admin_name', 'file_name',
            'total_records', 'successful_records', 'failed_records', 'upload_date',
            'status', 'error_log'
        ]
        read_only_fields = fields


# ── Password Change Serializers ───────────────────────────────────────────────

class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8, max_length=20)
    confirm_password = serializers.CharField(write_only=True)
    
    def validate_new_password(self, value):
        if not PASSWORD_UPPERCASE_RE.search(value):
            raise serializers.ValidationError("Password must contain at least one uppercase letter.")
        if not PASSWORD_SPECIAL_RE.search(value):
            raise serializers.ValidationError("Password must contain at least one special character.")
        return value
    
    def validate(self, attrs):
        if attrs.get('new_password') != attrs.get('confirm_password'):
            raise serializers.ValidationError({"confirm_password": "Passwords do not match"})
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    
    def validate_email(self, value):
        if not User.objects.filter(email_id=value).exists():
            raise serializers.ValidationError("No user found with this email address")
        return value


class ResetPasswordSerializer(serializers.Serializer):
    new_password = serializers.CharField(write_only=True, min_length=8, max_length=20)
    confirm_password = serializers.CharField(write_only=True)
    
    def validate_new_password(self, value):
        if not PASSWORD_UPPERCASE_RE.search(value):
            raise serializers.ValidationError("Password must contain at least one uppercase letter.")
        if not PASSWORD_SPECIAL_RE.search(value):
            raise serializers.ValidationError("Password must contain at least one special character.")
        return value
    
    def validate(self, attrs):
        if attrs.get('new_password') != attrs.get('confirm_password'):
            raise serializers.ValidationError({"confirm_password": "Passwords do not match"})
        return attrs