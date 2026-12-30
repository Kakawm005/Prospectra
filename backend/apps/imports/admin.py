from django.contrib import admin

from apps.imports.models import ImportBatch


@admin.register(ImportBatch)
class ImportBatchAdmin(admin.ModelAdmin):
    list_display = ('filename', 'uploaded_at', 'processing_status', 'total_records', 'valid_records', 'duplicate_records', 'invalid_records')
    list_filter = ('processing_status', 'uploaded_at', 'detected_encoding', 'detected_delimiter')
    search_fields = ('filename',)
    readonly_fields = ('uploaded_at', 'total_records', 'valid_records', 'duplicate_records', 'invalid_records', 'detected_encoding', 'detected_delimiter', 'errors', 'warnings')
