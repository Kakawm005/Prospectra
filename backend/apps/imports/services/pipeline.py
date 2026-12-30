from django.db import transaction

from apps.establishments.models import Establishment
from apps.imports.models import ImportBatch
from apps.leads.models import Lead
from apps.services.csv_reader import read_csv_upload
from apps.services.data_normalizer import deduplication_key, normalize_rows
from apps.services.lead_scorer import score_lead
from apps.services.website_classifier import classify_website


def process_import(batch, uploaded_file):
    frame, encoding, delimiter, malformed_rows = read_csv_upload(uploaded_file)
    normalized, valid_mask, column_map = normalize_rows(frame)
    batch.detected_encoding = encoding
    batch.detected_delimiter = '\\t' if delimiter == '\t' else delimiter
    batch.total_records = len(frame.index) + malformed_rows
    missing_names = int((~valid_mask).sum())
    batch.invalid_records = missing_names + malformed_rows
    batch.warnings = [f'{malformed_rows} linha(s) com quantidade inconsistente de colunas foram ignoradas.'] if malformed_rows else []

    candidates = []
    seen = set()
    duplicates = 0
    for row_index, row in normalized.loc[valid_mask].iterrows():
        data = {key: ('' if value is None else value) for key, value in row.to_dict().items()}
        key = deduplication_key(data)
        if key in seen:
            duplicates += 1
            continue
        seen.add(key)
        candidates.append((key, data, int(row_index)))

    existing = set()
    keys = list(seen)
    for offset in range(0, len(keys), 500):
        existing.update(Establishment.objects.filter(deduplication_key__in=keys[offset:offset + 500]).values_list('deduplication_key', flat=True))
    duplicates += len(existing)
    new_rows = [(key, data, index) for key, data, index in candidates if key not in existing]
    establishments = [Establishment(
        name=data['name'], category=data['category'], phone=data['phone'], email=data['email'], website=data['website'],
        instagram=data['instagram'], address=data['address'], city=data['city'], state=data['state'],
        rating=None if data['rating'] != data['rating'] else data['rating'],
        website_status=classify_website(data['website']), deduplication_key=key, import_batch=batch,
        source_data={str(column): str(frame.iloc[index][column]) for column in frame.columns},
    ) for key, data, index in new_rows]

    with transaction.atomic():
        Establishment.objects.bulk_create(establishments, batch_size=500, ignore_conflicts=True)
        created = list(Establishment.objects.filter(import_batch=batch).select_related('import_batch'))
        Lead.objects.bulk_create([
            Lead(establishment=establishment, score=score_lead(establishment)[0], score_breakdown=score_lead(establishment)[1])
            for establishment in created
        ], batch_size=500, ignore_conflicts=True)

    saved = len(created)
    races = len(new_rows) - saved
    duplicates += max(0, races)
    batch.valid_records = saved
    batch.duplicate_records = duplicates
    batch.processing_status = ImportBatch.Status.COMPLETED
    if missing_names:
        batch.warnings.append(f'{missing_names} linha(s) sem nome foram ignoradas.')
    if duplicates:
        batch.warnings.append(f'{duplicates} registro(s) duplicado(s) foram ignorados.')
    batch.save(update_fields=['detected_encoding', 'detected_delimiter', 'total_records', 'invalid_records', 'valid_records', 'duplicate_records', 'processing_status', 'warnings'])
    return batch, column_map
