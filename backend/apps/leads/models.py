from django.db import models


class Lead(models.Model):
    class CommercialStatus(models.TextChoices):
        NEW = 'new', 'Novo'
        REVIEW = 'review', 'Em análise'
        CONTACTED = 'contacted', 'Contato realizado'
        NEGOTIATING = 'negotiating', 'Em negociação'
        CONVERTED = 'converted', 'Convertido'
        DISMISSED = 'dismissed', 'Descartado'

    establishment = models.OneToOneField('establishments.Establishment', on_delete=models.CASCADE, related_name='lead')
    score = models.PositiveSmallIntegerField(default=0, db_index=True)
    score_breakdown = models.JSONField(default=dict, blank=True)
    commercial_status = models.CharField(max_length=16, choices=CommercialStatus.choices, default=CommercialStatus.NEW, db_index=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-score', '-created_at']

    def __str__(self):
        return f'{self.establishment.name} ({self.score})'


class LeadActivity(models.Model):
    lead = models.ForeignKey(Lead, on_delete=models.CASCADE, related_name='activities')
    activity_type = models.CharField(max_length=80)
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.activity_type}: {self.lead.establishment.name}'
