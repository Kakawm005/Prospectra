from django.contrib import admin

from apps.leads.models import Lead, LeadActivity


class LeadActivityInline(admin.TabularInline):
    model = LeadActivity
    extra = 0
    readonly_fields = ('created_at',)


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ('establishment', 'score', 'commercial_status', 'updated_at')
    list_filter = ('commercial_status', 'updated_at')
    search_fields = ('establishment__name', 'establishment__city', 'establishment__category')
    readonly_fields = ('score', 'score_breakdown', 'created_at', 'updated_at')
    inlines = [LeadActivityInline]
