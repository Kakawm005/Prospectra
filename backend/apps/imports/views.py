from rest_framework import status, viewsets
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response

from apps.imports.models import ImportBatch
from apps.imports.serializers import ImportBatchSerializer, ImportUploadSerializer
from apps.imports.services.pipeline import process_import


class ImportBatchViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ImportBatchSerializer
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return ImportBatch.objects.all()

    def create(self, request):
        serializer = ImportUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        uploaded_file = serializer.validated_data['file']
        batch = ImportBatch.objects.create(filename=uploaded_file.name[:255])
        try:
            batch, columns = process_import(batch, uploaded_file)
        except (ValueError, UnicodeError) as exc:
            batch.processing_status = ImportBatch.Status.FAILED
            batch.errors = [str(exc)]
            batch.save(update_fields=['processing_status', 'errors'])
            return Response({'import': ImportBatchSerializer(batch).data, 'errors': batch.errors}, status=status.HTTP_400_BAD_REQUEST)
        except Exception:
            batch.processing_status = ImportBatch.Status.FAILED
            batch.errors = ['Falha interna ao processar o arquivo. Verifique o CSV ou tente novamente.']
            batch.save(update_fields=['processing_status', 'errors'])
            raise
        data = ImportBatchSerializer(batch).data
        data['mapped_columns'] = columns
        return Response(data, status=status.HTTP_201_CREATED)
