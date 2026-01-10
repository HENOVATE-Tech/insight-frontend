# AI Dashboard Awareness Walkthrough

## Overview
The Henovate AI assistant is now context-aware. It understands the active view and specific metrics displayed on the dashboard, allowing it to answer questions like "What is the current volume?" or "Explain these anomalies" relevant to the user's current screen.

## Changes Implemented

### 1. Core AI Context (`AIContext.tsx`)
- Added `dashboardState` to the AI context to hold real-time metrics.
- Added `updateDashboardState` function for components to push their state.

### 2. AI Service Logic (`aiService.ts`)
- Updated `processQuery` to prioritize dashboard context.
- Added handlers for:
    - **"What am I looking at?"**: Summarizes the active view and monitored metrics.
    - **"Volume/Stats"**: Returns specific numbers from the view (e.g., Transaction Volume, Throughput).
    - **"Anomalies"**: Provides details on detected alerts and suggestions.

### 3. Component Integration
The following components now sync their state to the AI:

#### A. Main Dashboard (`Dashboard.tsx`)
- **Metrics**: Total Transactions, Volume (Revenue), Anomalies, Success Rate.
- **Context**: Detects "Overview", "Fintech", etc. views.

#### B. Ingestion Dashboard (`IngestionDashboard.tsx`)
- **Metrics**: Source Count, Throughput (tx/m), Clean Rate, Latency, System Status.
- **Context**: "Data Ingestion" tab.

#### C. Reconciliation Rules (`ReconciliationRules.tsx`)
- **Metrics**: Active Rulesets, Total Rules, Success Rate, Last Run time.
- **Context**: "Reconciliation Rules" tab.

## Verification Checklist

### Build Verification
- [x] `npm run build` passes successfully.

### Manual Testing Scenarios

1.  **Ingestion View**:
    - Navigate to **Data Ingestion**.
    - Open AI Assistant.
    - Ask: *"What is the current throughput?"*
    - **Expected**: AI responds with the value from the "Real-time Inflow" card (e.g., "15,000 tx/m").

2.  **Overview Dashboard**:
    - Navigate to **Dashboard**.
    - Ask: *"Are there any anomalies?"*
    - **Expected**: AI reports the number of anomalies detected and the top alert type.

3.  **General Context**:
    - Navigate to any integrated page.
    - Ask: *"Where am I?"* or *"What am I looking at?"*
    - **Expected**: AI identifies the module (e.g., "Transformation Engine") and lists available metrics.

## Troubleshooting
- If the AI says "I don't have that information," ensure the `useEffect` hook in the component has fired (requires the component to be mounted and data to be loaded).
