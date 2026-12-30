from django.db import models


class ImportBatch(models.Model):
    class Status(models.TextChoices):
        PROCESSING = 'processing', 'Em processamento'
        COMPLETED = 'completed', 'Concluída'
        FAILED = 'failed', 'Falhou'

    filename = models.CharField(max_length=255)
    uploaded_at = models.DateTimeField(auto_now_add=True, db_index=True)
    total_records = models.PositiveIntegerField(default=0)
    valid_records = models.PositiveIntegerField(default=0)
    duplicate_records = models.PositiveIntegerField(default=0)
    invalid_records = models.PositiveIntegerField(default=0)
    processing_status = models.CharField(max_length=16, choices=Status.choices, default=Status.PROCESSING, db_index=True)
    detected_encoding = models.CharField(max_length=32, blank=True)
    detected_delimiter = models.CharField(max_length=8, blank=True)
    errors = models.JSONField(default=list, blank=True)
    warnings = models.JSONField(default=list, blank=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f'{self.filename} ({self.get_processing_status_display()})'
