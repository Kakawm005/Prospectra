# API Prospecta

API REST em Django REST Framework para importar CSV, normalizar estabelecimentos, deduplicar leads, classificar presença de website, calcular análises e exportar resultados.

## Executar localmente

Na raiz do repositório, crie/ative o ambiente virtual e instale as dependências:

```powershell
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

Configure as variáveis copiando `.env.example` para `.env` e exporte-as no shell. Na primeira execução, crie as migrações e aplique-as:

```powershell
cd backend
..\.venv\Scripts\python.exe manage.py makemigrations imports establishments leads
..\.venv\Scripts\python.exe manage.py migrate
..\.venv\Scripts\python.exe manage.py runserver
```

Não há contas nem autenticação. A API só responde a conexões locais do próprio computador por middleware de loopback; mantenha o servidor em `127.0.0.1`.

Em outro terminal, inicie o frontend também em loopback:

```powershell
cd frontend
npm run dev -- --host 127.0.0.1
```

O frontend Vite usa proxy `/api` para `http://127.0.0.1:8000` no desenvolvimento. Para origens diferentes em produção, configure `VITE_API_BASE_URL` no frontend e `CORS_ALLOWED_ORIGINS` no backend.

## Rotas

| Método | Rota | Uso |
| --- | --- | --- |
| POST | `/api/imports/` | Upload multipart no campo `file` |
| GET | `/api/imports/` | Histórico paginado |
| GET | `/api/imports/{id}/` | Detalhes, contagens e avisos |
| GET | `/api/establishments/` | Estabelecimentos paginados e filtráveis |
| GET | `/api/establishments/{id}/` | Detalhe do estabelecimento |
| GET | `/api/leads/` | Leads paginados e filtráveis |
| GET | `/api/leads/{id}/` | Lead, score e atividades |
| PATCH | `/api/leads/{id}/` | Atualizar status comercial e notas |
| POST | `/api/leads/{id}/activities/` | Registrar atividade comercial |
| GET | `/api/leads/export/` | Exportar leads filtrados como CSV UTF-8 com BOM |
| GET | `/api/analytics/overview/` | Indicadores gerais e qualidade de dados |
| GET | `/api/analytics/categories/` | Contagem e proporção por segmento |
| GET | `/api/analytics/locations/` | Contagem e proporção por cidade/estado |

### Upload de CSV

```powershell
curl.exe -F "file=@estabelecimentos.csv" http://127.0.0.1:8000/api/imports/
```

O leitor tenta UTF-8 com/sem BOM, Windows-1252 e Latin-1. Detecta vírgula, ponto e vírgula, tabulação ou pipe. A coluna `nome` é obrigatória; aceita também os cabeçalhos `name` e `estabelecimento`. Colunas opcionais incluem categoria/segmento, telefone, email, website/site, Instagram, endereço, cidade, estado/UF e avaliação. Linhas sem nome são ignoradas. Upload máximo: 10 MB.

Sem URL em `website`, o registro é classificado como oportunidade sem site com base no conteúdo importado. A API não faz consultas externas para confirmar o estado atual do domínio. O score é uma heurística de 0 a 100; `score_breakdown` informa a contribuição de cada campo.

### Filtros

Estabelecimentos aceitam `search`, `city`, `state`, `category`, `website_status` (`has_website`, `no_website`, `unverified`), `has_phone` e `has_email`. Leads também aceitam `commercial_status` (`new`, `review`, `contacted`, `negotiating`, `converted`, `dismissed`), `min_score` e `max_score`. Os mesmos filtros de leads podem ser enviados em `/api/leads/export/`.

## Dados e proteção

Cada importação registra arquivo de origem, horário, codificação e delimitador detectados, contagens, avisos e estado do processamento. Middleware rejeita conexões cujo endereço remoto não seja loopback, mantendo o acesso na máquina local. Upload é limitado a 10 MB, respostas de coleção são paginadas e existe throttling. O banco SQLite fica local em `backend/db.sqlite3`.
