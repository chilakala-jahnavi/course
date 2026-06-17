from rest_framework import serializers
from .models import SubjectMaster

class SubjectMasterSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubjectMaster
        fields = '__all__'
        read_only_fields = ['sm_id', 'created_at', 'modified_at']