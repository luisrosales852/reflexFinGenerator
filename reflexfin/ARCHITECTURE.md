# AI-Powered Financial Reporting Platform - Architecture

## Core Concept

A web application where AI agents intelligently generate and edit financial reports by selectively filtering data and feeding it to appropriate visualizations. The system emphasizes **safety, auditability, and user control** over full automation.

---

## Architectural Layers

### 1. Data Layer
- Normalized financial data warehouse for time-series data
- Redis caching for frequently accessed metrics
- Version control for data snapshots
- **Raw data remains immutable** - AI adds interpretive layers on top

### 2. Agent Orchestration Layer

Hierarchical multi-agent system with coordinator routing tasks to specialists:

| Agent Type | Responsibility |
|------------|----------------|
| **Data Filter Agents** | Query and transform financial data |
| **Report Generator Agents** | Compose narratives and select visualizations |
| **Editor Agents** | Modify existing reports |
| **Validation Agents** | Ensure accuracy and flag anomalies |

Key patterns:
- Intent classification layer determines user requests before agent execution
- Agents generate **specifications** (not final outputs) to prevent hallucinations
- Declarative specifications rendered by frontend

### 3. Report Engine
- Flexible template management for different report types
- Schema allowing AI modifications without breaking structure
- Complete version history with rollback capability
- Multiple export formats (PDF, Excel, interactive web)

---

## State Management: Event-Sourced Architecture

Every agent action recorded as an event:
```
DataFiltered → SectionAdded → ChartModified → ReportPublished
```

Benefits:
- Reports can be reconstructed from event streams
- Complete audit trail and rollback
- Enables real-time collaboration

---

## Graph Selection: Hybrid Recommendation System

1. Agent analyzes data characteristics
2. Suggests visualization type with confidence score
3. User can accept or override suggestion
4. Balances AI intelligence with user agency

---

## Selective Data Filtering: Four-Phase Pipeline

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Query Planning │ ──▶ │ Relevance Filter │ ──▶ │  Transformation │ ──▶ │ Context Assembly│
│                 │     │                  │     │    Pipeline     │     │                 │
│ Agent creates   │     │ Retrieve only    │     │ Apply calcs &   │     │ Prepare data    │
│ query plan      │     │ necessary slices │     │ aggregations    │     │ for viz target  │
└─────────────────┘     └──────────────────┘     └─────────────────┘     └─────────────────┘
```

Uses RAG/CRAG principles: verify relevance before processing, step-back prompting for context.

---

## User Experience Modes

### Creation Mode
- Conversational interface for generating new reports
- Agent orchestrator decomposes requests into subtasks
- Iterative refinement with user review

### Edit Mode
- User highlights sections or issues commands
- Agent proposes changes for approval
- Maintains complete version history

---

## Critical Design Principles

> **Source of Truth Philosophy**
> - Raw financial data remains immutable
> - AI adds interpretive layers on top of data
> - Agents modify presentation and filtering, not underlying data
> - Safety-first approach for financial integrity

> **Agents as Assistants, Not Autonomous Workers**
> - Agents suggest, users approve
> - Essential for financial accuracy and compliance

---

## Scalability Considerations

- Multi-tenancy with isolated data per business
- Permission systems (create/edit/approve hierarchy)
- Async processing for heavy calculations
- Intelligent caching to manage AI costs
- Message queue for agent coordination
- Vector database for semantic search over historical reports

---

## Enhancement Suggestions

### 1. Confidence-Based Escalation
When an agent's confidence in a recommendation falls below a threshold, automatically escalate to human review with highlighted uncertainty zones.

### 2. Template Learning System
Track which visualizations users accept vs. override. Use this feedback loop to improve future recommendations without explicit training.

### 3. Anomaly Detection Pipeline
Add a pre-processing step that flags statistical anomalies in the data before report generation. Agents can then explicitly call out unusual patterns.

### 4. Progressive Disclosure
For complex reports, implement a layered approach:
- Summary layer (AI-generated highlights)
- Detail layer (full data tables)
- Source layer (raw data references)

### 5. Semantic Versioning for Reports
Track not just content changes but the *meaning* of changes (data source update vs. presentation tweak vs. correction).

### 6. Guardrails as First-Class Citizens
Build compliance checks directly into the agent pipeline:
- Data access audit logging
- Calculation verification against known formulas
- Output sanity checks (e.g., percentages that sum to 100%)

---

## Agent Service Architecture

### Deployment Pattern: Separate Python Microservice

The agent orchestration layer lives in a **dedicated FastAPI service**, separate from the Next.js frontend. This provides:

- **Language flexibility**: Python ecosystem for AI/ML (LangChain, Anthropic SDK, pandas)
- **Independent scaling**: Scale agents separately from frontend based on load
- **Clean separation**: Frontend renders specifications, backend executes intelligence
- **Easier testing**: Agent logic testable without browser/UI dependencies

### System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  FRONTEND (Next.js)                                             │
│  - User interface & intent capture                              │
│  - Specification rendering (charts, tables, reports)            │
│  - Optimistic UI updates                                        │
│  - WebSocket connection for streaming responses                 │
└─────────────────────────────────────────────────────────────────┘
                              │ HTTP / WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  NEXT.JS API LAYER                                              │
│  - Authentication / Session management                          │
│  - Request validation & rate limiting                           │
│  - Proxy to Agent Service (keeps service internal)              │
└─────────────────────────────────────────────────────────────────┘
                              │ Internal API
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  AGENT SERVICE (Python FastAPI)                                 │
│  ┌────────────────────────────────────────────────────────────┐│
│  │ COORDINATOR AGENT                                          ││
│  │ - Intent classification                                    ││
│  │ - Task decomposition                                       ││
│  │ - Workflow orchestration                                   ││
│  └────────────────────────────────────────────────────────────┘│
│           │              │              │              │        │
│           ▼              ▼              ▼              ▼        │
│  ┌──────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐ │
│  │ Data Filter  │ │  Report    │ │   Editor   │ │ Validation │ │
│  │    Agent     │ │ Generator  │ │   Agent    │ │   Agent    │ │
│  │              │ │   Agent    │ │            │ │            │ │
│  │ - SQL gen    │ │ - Narrative│ │ - Diff gen │ │ - Anomaly  │ │
│  │ - Transform  │ │ - Viz spec │ │ - Version  │ │ - Sanity   │ │
│  │ - Aggregate  │ │ - Template │ │ - Merge    │ │ - Guardrail│ │
│  └──────────────┘ └────────────┘ └────────────┘ └────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
     ┌──────────────┐ ┌────────────┐ ┌──────────────┐
     │  PostgreSQL  │ │   Redis    │ │ Claude API   │
     │  + Events    │ │   Cache    │ │ / OpenAI     │
     └──────────────┘ └────────────┘ └──────────────┘
```

### Agent Service Directory Structure

```
agent-service/
├── app/
│   ├── main.py                 # FastAPI app entry
│   ├── config.py               # Environment & settings
│   │
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── base.py             # Base agent class
│   │   ├── coordinator.py      # Orchestrator agent
│   │   ├── data_filter.py      # Data querying & transformation
│   │   ├── report_generator.py # Report composition
│   │   ├── editor.py           # Report modification
│   │   └── validator.py        # Accuracy & anomaly checks
│   │
│   ├── tools/
│   │   ├── __init__.py
│   │   ├── sql_generator.py    # Natural language → SQL
│   │   ├── chart_spec.py       # Generate chart specifications
│   │   ├── calculations.py     # Financial formulas
│   │   └── data_loader.py      # CSV/DB data access
│   │
│   ├── events/
│   │   ├── __init__.py
│   │   ├── store.py            # Event sourcing storage
│   │   ├── models.py           # Event type definitions
│   │   └── replay.py           # State reconstruction
│   │
│   ├── api/
│   │   ├── __init__.py
│   │   ├── routes.py           # HTTP endpoints
│   │   └── websocket.py        # Streaming responses
│   │
│   └── schemas/
│       ├── __init__.py
│       ├── requests.py         # Input validation
│       └── responses.py        # Output specifications
│
├── tests/
├── requirements.txt
├── Dockerfile
└── docker-compose.yml
```

### Agent Location & Responsibilities

| Agent | Location | Responsibilities |
|-------|----------|------------------|
| **Coordinator** | `agents/coordinator.py` | Intent classification, task routing, workflow state |
| **Data Filter** | `agents/data_filter.py` | SQL generation, data slicing, aggregations |
| **Report Generator** | `agents/report_generator.py` | Narrative composition, chart selection, template filling |
| **Editor** | `agents/editor.py` | Diff generation, version control, merge handling |
| **Validator** | `agents/validator.py` | Anomaly detection, formula verification, guardrails |

### Communication Protocol

**Frontend → Agent Service:**
```json
{
  "intent": "generate_report",
  "context": {
    "data_source": "sales_2025",
    "user_query": "Show me monthly revenue by product category",
    "report_id": null
  },
  "session_id": "abc123"
}
```

**Agent Service → Frontend (Streaming):**
```json
{
  "event": "agent_step",
  "agent": "data_filter",
  "status": "completed",
  "output": {
    "type": "chart_spec",
    "chart_type": "bar",
    "data": [...],
    "config": {...}
  }
}
```

### Why Python for Agents

1. **AI/ML Ecosystem**: Native support for Anthropic, OpenAI, LangChain, LlamaIndex
2. **Data Processing**: pandas, numpy for financial calculations
3. **Async Support**: FastAPI + asyncio for concurrent agent execution
4. **Type Safety**: Pydantic for request/response validation
5. **Deployment**: Well-established patterns for Python microservices

---

## Tech Stack

| Component | Technology | Notes |
|-----------|------------|-------|
| **Frontend** | Next.js + React | UI, specification rendering |
| **Charts** | Recharts | Declarative, React-native |
| **Agent Service** | Python + FastAPI | Agent orchestration |
| **AI Provider** | Claude API (Anthropic) | Primary LLM |
| **Database** | PostgreSQL | Data + event store |
| **Cache** | Redis | Metrics, session state |
| **Queue** | Celery + Redis | Async agent tasks |
| **Vector DB** | Weaviate | Semantic search (Phase 5+) |

---

## Implementation Phases

1. **Phase 1**: Basic visualization with static data filtering ✅
2. **Phase 2**: Report template system with export
3. **Phase 3**: Agent service foundation (FastAPI + Coordinator)
4. **Phase 4**: Event-sourced state and audit trail
5. **Phase 5**: Full multi-agent orchestration
6. **Phase 6**: Scaling, caching, and optimization
