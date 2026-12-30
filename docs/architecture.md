# Arquitetura da Prospecta

## Componentes

- `frontend/`: React + TypeScript conectado à API local.
- `backend/config/`: configuração Django, DRF, acesso local e rotas raiz.
- `backend/apps/imports/`: lote, validação de upload e histórico de processamento.
- `backend/apps/establishments/`: modelo normalizado, filtros e consulta de estabelecimentos.
- `backend/apps/leads/`: score, status comercial, atividades, filtros e exportação.
- `backend/apps/analytics/`: visão geral, agrupamento por segmento e localização.
- `backend/apps/services/`: leitura CSV, normalização, deduplicação, classificação de site e score.

## Pipeline de importação

O endpoint cria um lote local e processa o CSV de forma síncrona: detecta codificação/delimitador, mapeia cabeçalhos, ignora linhas sem nome e linhas malformadas, normaliza campos, calcula chave SHA-256 de deduplicação, persiste estabelecimentos únicos, cria leads e calcula score. O lote guarda as contagens, origem, avisos e estado final.

A deduplicação combina nome e telefone quando há telefone; sem telefone, combina nome, cidade e estado. A restrição única no banco protege também contra duplicação concorrente. A presença de website é inferida a partir dos dados importados, sem consultar a internet.

## Segurança e escala

Não existem contas de usuário nem tela de login. Middleware aceita somente conexões loopback do próprio computador. Upload é limitado a 10 MB e respostas de coleção são paginadas. O processamento usa Pandas em memória com inserções em lotes de 500, adequado para milhares de linhas.
