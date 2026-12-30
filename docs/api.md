# API Prospecta

Base URL local: `http://127.0.0.1:8000/api/`. Não há contas ou login; a API aceita conexões somente do próprio computador. Ver [README do backend](../backend/README.md) para instalação, filtros e exemplos.

| Método | Endpoint | Resposta/ação |
| --- | --- | --- |
| POST | `/imports/` | Multipart `file`; cria lote e processa CSV |
| GET | `/imports/` | Histórico paginado local |
| GET | `/imports/{id}/` | Estado, contagens, encoding, delimitador e avisos |
| GET | `/establishments/` | Lista paginada e filtrada |
| GET | `/establishments/{id}/` | Detalhes normalizados |
| GET | `/analytics/overview/` | Totais, presença de site e qualidade dos dados |
| GET | `/analytics/categories/` | Totais, oportunidades e percentuais por categoria |
| GET | `/analytics/locations/` | Totais, oportunidades e percentuais por cidade/estado |
| GET | `/leads/` | Lista paginada, filtrável por localização, site, score e status |
| GET | `/leads/{id}/` | Lead, score detalhado e atividades |
| PATCH | `/leads/{id}/` | Atualiza `commercial_status` e/ou `notes` |
| POST | `/leads/{id}/activities/` | Cria atividade com `activity_type` e `description` |
| GET | `/leads/export/` | Baixa CSV com os filtros da consulta |

Status de website: `has_website`, `no_website`, `unverified`. Status comercial: `new`, `review`, `contacted`, `negotiating`, `converted`, `dismissed`.
