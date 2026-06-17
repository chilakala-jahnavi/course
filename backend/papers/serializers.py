from rest_framework import serializers
from .models import PapersMaster

class PapersMasterSerializer(serializers.ModelSerializer):
    class Meta:
        model = PapersMaster
        fields = '__all__'
        read_only_fields = ['p_id', 'created_at', 'modified_at']