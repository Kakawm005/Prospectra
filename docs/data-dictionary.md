# Dicionário de dados

## ImportBatch

Representa uma origem de dados: nome original do arquivo, instante, quantidade total/válida/duplicada/inválida, estado, codificação, delimitador, erros e avisos.

## Establishment

Guarda campos normalizados do CSV, estado da presença de website, chave de deduplicação única, valores originais em `source_data` e referência ao lote de origem. A API não serializa `source_data` nem a chave interna.

## Lead

Um lead por estabelecimento. Guarda score inteiro de 0 a 100, detalhamento JSON da heurística, status comercial, notas e timestamps.

## LeadActivity

Evento associado a um lead, com tipo, descrição e data.
