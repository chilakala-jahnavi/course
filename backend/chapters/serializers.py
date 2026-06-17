from rest_framework import serializers
from .models import ChapterMaster

class ChapterMasterSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChapterMaster
        fields = '__all__'
        read_only_fields = ['chapter_key', 'created_at', 'modified_at']