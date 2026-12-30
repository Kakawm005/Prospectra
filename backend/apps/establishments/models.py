from django.db import models


class Establishment(models.Model):
    class WebsiteStatus(models.TextChoices):
        HAS_WEBSITE = 'has_website', 'Com site'
        NO_WEBSITE = 'no_website', 'Sem site'
        UNVERIFIED = 'unverified', 'Não verificado'

    name = models.CharField(max_length=255, db_index=True)
    category = models.CharField(max_length=120, blank=True, db_index=True)
    phone = models.CharField(max_length=40, blank=True)
    email = models.EmailField(max_length=254, blank=True)
    website = models.URLField(max_length=500, blank=True)
    instagram = models.CharField(max_length=150, blank=True)
    address = models.CharField(max_length=500, blank=True)
    city = models.CharField(max_length=120, blank=True, db_index=True)
    state = models.CharField(max_length=80, blank=True, db_index=True)
    rating = models.DecimalField(max_digits=3, decimal_places=2, null=True, blank=True)
    website_status = models.CharField(max_length=16, choices=WebsiteStatus.choices, default=WebsiteStatus.UNVERIFIED, db_index=True)
    deduplication_key = models.CharField(max_length=64, unique=True, db_index=True)
    source_data = models.JSONField(default=dict, blank=True)
    import_batch = models.ForeignKey('imports.ImportBatch', null=True, blank=True, on_delete=models.SET_NULL, related_name='establishments')
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name', 'id']
        indexes = [models.Index(fields=['city', 'state']), models.Index(fields=['website_status', 'category'])]

    def __str__(self):
        return self.name
