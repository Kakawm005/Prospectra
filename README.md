# Prospectra

**Transforme dados de estabelecimentos em oportunidades comerciais.**

O Prospectra é uma plataforma de inteligência comercial desenvolvida para facilitar a identificação, organização e qualificação de potenciais clientes.

A partir da importação de bases de estabelecimentos em CSV, a plataforma processa, normaliza e organiza os dados, identifica oportunidades de negócios e atribui pontuações para auxiliar na priorização de leads.

Com filtros avançados, indicadores analíticos e exportação de dados, o Prospectra transforma listas desorganizadas em informações úteis para orientar estratégias de prospecção comercial.

---

## Visão geral

Empresas e profissionais que trabalham com prospecção frequentemente enfrentam um problema: possuem acesso a grandes volumes de dados, mas encontram dificuldades para organizá-los, identificar oportunidades e decidir quais potenciais clientes devem receber atenção primeiro.

O Prospectra foi desenvolvido para resolver esse problema.

A plataforma centraliza o processamento de bases comerciais e permite identificar estabelecimentos sem website cadastrado, organizar contatos, avaliar a qualidade dos dados e acompanhar o andamento das oportunidades comerciais.

## Principais funcionalidades

### Inteligência de dados
- Importação de bases de estabelecimentos por arquivos CSV.
- Normalização e padronização de informações.
- Identificação e deduplicação de estabelecimentos.
- Detecção de registros sem website informado.
- Avaliação da qualidade dos dados importados.

### Qualificação de leads
- Sistema de pontuação heurística de 0 a 100.
- Detalhamento dos critérios utilizados na pontuação.
- Identificação de oportunidades comerciais.
- Classificação e acompanhamento do status de cada lead.
- Registro de atividades e observações comerciais.

### Inteligência comercial
- Dashboard com indicadores gerais.
- Análise de oportunidades por segmento.
- Distribuição de estabelecimentos por cidade e estado.
- Indicadores de qualidade das bases importadas.
- Filtros para encontrar oportunidades específicas.

### Gestão e produtividade
- Histórico de importações.
- Visualização detalhada de estabelecimentos e leads.
- Filtros por localização, categoria, pontuação e disponibilidade de contatos.
- Exportação de leads filtrados em CSV.
- Paginação para trabalhar com grandes conjuntos de registros.

## Como funciona

O fluxo de utilização do Prospectra foi estruturado para transformar dados brutos em oportunidades comerciais organizadas.

1. **Importação:** carregue uma base de estabelecimentos em formato CSV.
2. **Processamento:** o sistema identifica colunas, normaliza informações e processa os registros.
3. **Organização:** estabelecimentos duplicados são identificados e os dados são estruturados.
4. **Qualificação:** os registros recebem classificações e pontuações com base nas informações disponíveis.
5. **Análise:** visualize indicadores, identifique segmentos e encontre oportunidades.
6. **Prospecção:** acompanhe leads, registre atividades comerciais e exporte os resultados.

## Tecnologias utilizadas

| Camada | Tecnologias |
|---|---|
| Backend | Python, Django, Django REST Framework |
| Frontend | React, Vite, JavaScript |
| Banco de dados | SQLite |
| Comunicação | API REST |
| Desenvolvimento | Git, GitHub, Node.js |

## Arquitetura do projeto

O projeto utiliza uma arquitetura separada entre backend e frontend, com comunicação por meio de uma API REST.

```text
prospectra/
│
├── backend/
│   ├── config/
│   ├── imports/
│   ├── establishments/
│   ├── leads/
│   ├── analytics/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── .env.example
└── README.md
```

## Executar localmente

### Pré-requisitos

- Python 3.10 ou superior.
- Node.js e npm.
- Git.

### 1. Clonar o repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd prospectra
```

### 2. Instalar as dependências do backend

Na raiz do projeto:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

### 3. Configurar as variáveis de ambiente

Copie o arquivo `.env.example` para `.env` e configure as variáveis necessárias.

### 4. Preparar o banco de dados

```powershell
cd backend

..\.venv\Scripts\python.exe manage.py makemigrations imports establishments leads
..\.venv\Scripts\python.exe manage.py migrate
```

### 5. Iniciar o backend

```powershell
..\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

### 6. Iniciar o frontend

Em outro terminal, na raiz do projeto:

```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1
```

O frontend estará disponível no endereço:

`http://127.0.0.1:5173`

A API estará disponível em:

`http://127.0.0.1:8000`

Durante o desenvolvimento, o Vite utiliza um proxy `/api` para encaminhar as requisições ao backend.

## API REST

O Prospectra disponibiliza endpoints organizados por domínio funcional.

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/api/imports/` | Importar uma base CSV |
| GET | `/api/imports/` | Consultar histórico de importações |
| GET | `/api/imports/{id}/` | Consultar detalhes da importação |
| GET | `/api/establishments/` | Listar estabelecimentos |
| GET | `/api/establishments/{id}/` | Consultar estabelecimento |
| GET | `/api/leads/` | Listar e filtrar leads |
| GET | `/api/leads/{id}/` | Consultar detalhes do lead |
| PATCH | `/api/leads/{id}/` | Atualizar informações comerciais |
| POST | `/api/leads/{id}/activities/` | Registrar atividade comercial |
| GET | `/api/leads/export/` | Exportar leads em CSV |
| GET | `/api/analytics/overview/` | Consultar indicadores gerais |
| GET | `/api/analytics/categories/` | Analisar oportunidades por categoria |
| GET | `/api/analytics/locations/` | Analisar oportunidades por localização |

### Importação de dados

A API aceita arquivos CSV de até 10 MB.

Exemplo de requisição:

```bash
curl.exe -F "file=@estabelecimentos.csv" http://127.0.0.1:8000/api/imports/
```

O importador oferece suporte a diferentes codificações e delimitadores:

- UTF-8.
- UTF-8 com BOM.
- Windows-1252.
- Latin-1.
- Vírgula, ponto e vírgula, tabulação e pipe.

A coluna `nome` é obrigatória. Também são aceitos os cabeçalhos `name` e `estabelecimento`.

Informações opcionais incluem categoria, telefone, e-mail, website, Instagram, endereço, cidade, estado e avaliação.

### Filtros disponíveis

**Estabelecimentos:**
- `search`
- `city`
- `state`
- `category`
- `website_status`
- `has_phone`
- `has_email`

**Leads:**
- Todos os filtros de estabelecimentos.
- `commercial_status`
- `min_score`
- `max_score`

Status comerciais disponíveis:

- `new`: Novo.
- `review`: Em análise.
- `contacted`: Contatado.
- `negotiating`: Em negociação.
- `converted`: Convertido.
- `dismissed`: Descartado.

Os filtros de leads também podem ser utilizados na exportação CSV.

## Critérios de classificação

O Prospectra utiliza uma pontuação heurística de 0 a 100 para auxiliar na priorização dos leads.

O resultado considera as informações disponíveis no registro e apresenta um detalhamento da contribuição de cada campo por meio de `score_breakdown`.

**Importante:** a ausência de uma URL no campo website indica uma oportunidade sem website cadastrado na base importada. O sistema não realiza consultas externas para verificar a existência ou disponibilidade atual de um domínio.

A pontuação é um indicador auxiliar de priorização, não uma garantia de potencial comercial.

## Segurança e tratamento de dados

O projeto implementa medidas para proteger o ambiente de execução:

- Middleware que restringe o acesso da API a conexões locais (loopback).
- Limite de 10 MB por arquivo importado.
- Paginação de resultados.
- Throttling de requisições.
- Registro de informações sobre cada importação.
- Armazenamento local utilizando SQLite.

**Atenção:** a versão atual não possui autenticação nem gerenciamento de usuários. O backend deve permanecer acessível exclusivamente por `127.0.0.1`. Não exponha o servidor diretamente à internet.

## Objetivo do projeto

O Prospectra tem como objetivo simplificar o processo de prospecção comercial por meio da organização, análise e qualificação de dados.

Mais do que importar planilhas, a proposta é transformar informações dispersas em uma base estruturada que ajude profissionais e empresas a identificar oportunidades e tomar decisões comerciais mais orientadas por dados.

---

**Prospectra — Dados organizados. Oportunidades identificadas.**
