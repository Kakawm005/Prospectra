from rest_framework import serializers

from apps.imports.models import ImportBatch


class ImportBatchSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImportBatch
        fields = ['id', 'filename', 'uploaded_at', 'total_records', 'valid_records', 'duplicate_records', 'invalid_records', 'processing_status', 'detected_encoding', 'detected_delimiter', 'errors', 'warnings']
        read_only_fields = fields


class ImportUploadSerializer(serializers.Serializer):
    file = serializers.FileField()

    def validate_file(self, value):
        if not value.name.lower().endswith('.csv'):
            raise serializers.ValidationError('Envie um arquivo com extensão .csv.')
        if value.size > 10 * 1024 * 1024:
            raise serializers.ValidationError('O arquivo deve ter no máximo 10 MB.')
        return value
