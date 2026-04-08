# CHURNSIGHT — AI AGENT BUILD BLUEPRINT
### Logistic Regression Customer Churn Prediction System
#### Full-Stack: C++ Data Structures → Python ML → React Dashboard

---

> **HOW TO USE THIS DOCUMENT**
> This file is the single source of truth for an AI agent building ChurnSight from scratch under human supervision. It is structured as a sequential, executable plan. The agent must:
> 1. Read the entire document before writing a single line of code
> 2. Execute one Phase at a time, pausing at every `[HUMAN CHECKPOINT]` marker
> 3. Never proceed past a checkpoint without explicit human approval
> 4. Maintain the contracts defined in each layer — C++ output schema, Python API schema, and Frontend data shapes are frozen once defined
> 5. Run the specified tests at the end of every module before moving to the next

---

## TABLE OF CONTENTS

1. [Project Identity](#1-project-identity)
2. [Architecture Overview](#2-architecture-overview)
3. [Repository Setup](#3-repository-setup)
4. [Phase 1 — C++ Preprocessing Engine](#4-phase-1--c-preprocessing-engine)
5. [Phase 2 — Python ML Backend](#5-phase-2--python-ml-backend)
6. [Phase 3 — FastAPI Endpoints](#6-phase-3--fastapi-endpoints)
7. [Phase 4 — React Frontend Dashboard](#7-phase-4--react-frontend-dashboard)
8. [Phase 5 — Integration Testing](#8-phase-5--integration-testing)
9. [Deployment & Git Hygiene](#9-deployment--git-hygiene)
10. [Data Contracts (Frozen Schemas)](#10-data-contracts-frozen-schemas)
11. [Agent Rules & Constraints](#11-agent-rules--constraints)

---

## 1. PROJECT IDENTITY

**Name:** ChurnSight
**Tagline:** ML-Powered Customer Churn Prediction with Full-Stack Data Structure Integration

**Problem Statement:**
Telecom companies lose significant revenue to customer churn. ChurnSight identifies at-risk customers before they leave by running a high-performance C++ preprocessing pipeline, training three classification models (Logistic Regression, Decision Tree, Random Forest) in Python, and surfacing predictions and analytics through an interactive React dashboard.

**Primary Technical Goals:**
- Demonstrate practical integration of C++ data structures (Hash Table, BST, Queue, Graph) in a real ML preprocessing pipeline
- Train, evaluate, and compare Logistic Regression (primary), Decision Tree, and Random Forest classifiers
- Serve predictions and analytics through a FastAPI REST backend
- Visualize everything in a React dashboard with charts, prediction form, model comparison, and data explorer

**Dataset:** Telco Customer Churn (Kaggle)
- URL: https://www.kaggle.com/datasets/blastchar/telco-customer-churn
- File name after download: `WA_Fn-UseC_-Telco-Customer-Churn.csv`
- Rename to: `telco_raw.csv`
- Place at: `python/data/telco_raw.csv`

**Key columns used:** `customerID`, `tenure`, `MonthlyCharges`, `TotalCharges`, `Contract`, `InternetService`, `PaymentMethod`, `Churn`

---

## 2. ARCHITECTURE OVERVIEW

```
┌──────────────────────────────────────────────────────────────┐
│                     FRONTEND (React + Vite)                  │
│   PredictionForm │ ModelTable │ Charts │ ROC │ DataExplorer  │
│                  Port: 5173                                   │
└────────────────────────┬─────────────────────────────────────┘
                         │  HTTP/JSON  (REST API)
                         │  Base URL: http://localhost:8000/api
┌────────────────────────▼─────────────────────────────────────┐
│                   PYTHON BACKEND (FastAPI)                    │
│   /predict │ /models/compare │ /analytics/* │ /data/explore  │
│   Logistic Regression │ Decision Tree │ Random Forest        │
│                  Port: 8000                                   │
└────────────────────────┬─────────────────────────────────────┘
                         │  subprocess call + file I/O
                         │  Input:  telco_raw.csv (or JSON stdin)
                         │  Output: telco_clean.csv + stats.json
┌────────────────────────▼─────────────────────────────────────┐
│               C++ PREPROCESSING ENGINE                        │
│   HashTable │ BST │ Queue │ Graph │ VectorOps │ Exporter     │
│   Compiled binary: cpp/build/preprocessor                    │
└──────────────────────────────────────────────────────────────┘
```

**Layer Responsibilities (strict — never cross these boundaries):**

| Layer | Owns | Does NOT Own |
|---|---|---|
| C++ | Raw CSV ingestion, data structure operations, normalization, feature dependency ordering, clean CSV + stats output | ML training, API serving, UI rendering |
| Python | ML training, model persistence, prediction inference, API endpoints, encoding/decoding | Raw CSV parsing, UI rendering |
| React | User interaction, API calls, data visualization | Business logic, ML, data processing |

**Inter-layer Communication:**

- **C++ → Python:** File I/O only. C++ writes `telco_clean.csv` and `stats.json`. Python reads them. For single-customer runtime calls, Python calls the binary with `--single` flag, sends JSON to stdin, reads JSON from stdout.
- **Python → React:** REST API over HTTP. All responses use the envelope: `{ "status": "ok", "data": {...} }`. Errors: `{ "status": "error", "message": "...", "code": 4xx }`.

---

## 3. REPOSITORY SETUP

### 3.1 Directory Structure (create this first, before any code)

```
churn-sight/
├── .gitignore
├── .env.example
├── README.md
├── docker-compose.yml          ← optional, build last
├── docs/
│   ├── schema.md               ← C++ output contract (fill after Phase 1)
│   ├── API.md                  ← endpoint specs (fill after Phase 3)
│   └── architecture.md        ← copy architecture diagram here
├── cpp/
│   ├── CMakeLists.txt
│   ├── src/
│   │   ├── main.cpp
│   │   ├── models/
│   │   │   └── Customer.h
│   │   ├── data_loader.cpp
│   │   ├── data_loader.h
│   │   ├── hash_table.cpp
│   │   ├── hash_table.h
│   │   ├── bst.cpp
│   │   ├── bst.h
│   │   ├── queue_processor.cpp
│   │   ├── queue_processor.h
│   │   ├── graph.cpp
│   │   ├── graph.h
│   │   ├── vector_ops.cpp
│   │   ├── vector_ops.h
│   │   ├── exporter.cpp
│   │   └── exporter.h
│   └── tests/
│       ├── test_hash_table.cpp
│       ├── test_bst.cpp
│       ├── test_queue.cpp
│       └── test_graph.cpp
├── python/
│   ├── requirements.txt
│   ├── .env
│   ├── main.py
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── predict.py
│   │   ├── models.py
│   │   ├── analytics.py
│   │   └── data.py
│   ├── ml/
│   │   ├── __init__.py
│   │   ├── train.py
│   │   ├── evaluate.py
│   │   └── pipeline.py
│   ├── services/
│   │   ├── __init__.py
│   │   └── cpp_bridge.py
│   ├── data/
│   │   ├── .gitkeep
│   │   └── README.md          ← "Place telco_raw.csv here"
│   ├── models_saved/
│   │   └── .gitkeep
│   └── tests/
│       ├── conftest.py
│       ├── test_endpoints.py
│       └── test_ml_pipeline.py
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── api/
│       │   └── api.js
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── Predict.jsx
│       │   ├── Analytics.jsx
│       │   └── DataExplorer.jsx
│       ├── components/
│       │   ├── PredictionForm.jsx
│       │   ├── PredictionResult.jsx
│       │   ├── ModelComparisonTable.jsx
│       │   ├── ChurnPieChart.jsx
│       │   ├── TenureBarChart.jsx
│       │   ├── ChargesAreaChart.jsx
│       │   ├── ROCCurveChart.jsx
│       │   ├── RetentionCard.jsx
│       │   └── DataTable.jsx
│       └── utils/
│           └── recommendations.js
└── scripts/
    ├── build_cpp.sh
    ├── run_preprocessing.sh
    ├── train_models.sh
    └── start_all.sh
```

### 3.2 `.gitignore`

```gitignore
# === PYTHON ===
__pycache__/
*.pyc
*.pyo
*.pyd
venv/
.venv/
env/
*.egg-info/
dist/
build/

# Model files — large, regeneratable by running train.py
python/models_saved/*.pkl
python/models_saved/*.joblib

# Environment secrets
.env
python/.env

# === C++ ===
cpp/build/
*.o
*.out
*.a
*.so
cpp/src/**/*.dSYM/

# Compiled binary — regeneratable by running build_cpp.sh
cpp/build/preprocessor

# === DATA — CRITICAL ===
# Raw dataset: Kaggle ToS requires manual download
python/data/telco_raw.csv
# Clean dataset: regeneratable from raw via C++ preprocessor
python/data/telco_clean.csv
python/data/stats.json
python/data/roc_data.json
python/data/evaluation.json

# === FRONTEND ===
node_modules/
frontend/dist/
frontend/.env.local
frontend/.env.production

# === IDE ===
.vscode/
.idea/
*.DS_Store
*.swp
*.swo
Thumbs.db
```

### 3.3 Git Branching Strategy

```
main          ← stable, tested, deployable
  └── dev     ← integration branch
        ├── feature/cpp-engine        ← Phase 1 work
        ├── feature/python-ml         ← Phase 2 work
        ├── feature/api-endpoints     ← Phase 3 work
        └── feature/frontend-dashboard ← Phase 4 work
```

**Rules:**
- Never commit directly to `main`
- Merge `feature/*` → `dev` only after that phase's tests pass
- Merge `dev` → `main` only after Phase 5 integration tests pass
- Commit message format: `[phase][module] description` e.g. `[cpp][bst] Add range query for tenure lookup`

**[HUMAN CHECKPOINT 0]**
> Confirm directory structure is created, `.gitignore` is in place, initial `git init` and first commit `"chore: project scaffold"` is done on `main`, and `dev` branch is checked out before proceeding.

---

## 4. PHASE 1 — C++ PREPROCESSING ENGINE

**Branch:** `feature/cpp-engine`
**Goal:** Build the C++ binary that consumes `telco_raw.csv` and produces `telco_clean.csv` + `stats.json`

### 4.1 `Customer.h` — Core Data Model

```cpp
// cpp/src/models/Customer.h
#pragma once
#include <string>

struct Customer {
    std::string customerID;
    int tenure;                    // months as customer
    double monthlyCharges;
    double totalCharges;
    std::string contract;          // "Month-to-month", "One year", "Two year"
    std::string internetService;   // "DSL", "Fiber optic", "No"
    std::string paymentMethod;
    bool churn;                    // true = churned

    // Normalized versions (filled by vector_ops)
    double tenureNorm;
    double monthlyChargesNorm;
    double totalChargesNorm;
};
```

### 4.2 Module 1 — `data_loader`

**Purpose:** Parse `telco_raw.csv` into a `std::vector<Customer>`

**Key implementation details:**
- Use `std::ifstream` to read CSV line by line
- Skip the header row
- Handle `TotalCharges` which can be an empty string for new customers — set to `0.0` in that case
- Trim whitespace from all string fields
- Convert `"Yes"/"No"` Churn column to `bool`
- Return vector of Customer structs

**Test — `test_data_loader`:**
```
ASSERT: loaded vector size == 7043 (full Telco dataset)
ASSERT: first customer has non-empty customerID
ASSERT: no customer has tenure < 0
ASSERT: churn field is valid bool for all records
```

### 4.3 Module 2 — `hash_table`

**Purpose:** Store all customer records in `std::unordered_map<std::string, Customer>` for O(1) lookup by `customerID`

**Interface:**
```cpp
class CustomerHashTable {
public:
    void insert(const Customer& c);
    Customer* find(const std::string& id);   // returns nullptr if not found
    size_t size() const;
    std::vector<Customer> getAllCustomers() const;
};
```

**Why this structure:** When the frontend submits a `customerID` for prediction, Python calls C++ with `--single --id <customerID>`. The hash table resolves it in O(1) rather than scanning 7000 rows.

**Test — `test_hash_table`:**
```
ASSERT: insert 100 customers, size() == 100
ASSERT: find() on known ID returns correct customer
ASSERT: find() on unknown ID returns nullptr
ASSERT: 1000 random lookups complete in < 5ms total
```

### 4.4 Module 3 — `bst`

**Purpose:** Binary Search Tree keyed on `tenure` (int). Each node stores a list of customers at that tenure value. Enables range queries: "give me all customers with tenure in [lo, hi]".

**Interface:**
```cpp
class TenureBST {
public:
    void insert(const Customer& c);
    std::vector<Customer> rangeQuery(int lo, int hi) const;
    double churnRateInRange(int lo, int hi) const;  // returns 0.0 to 1.0
};
```

**Why this structure:** The frontend's "Churn by Tenure" bar chart needs churn rates for four tenure buckets: [1–12], [13–24], [25–48], [49+]. The BST provides these via four range queries rather than four full-dataset scans.

**Tenure buckets to pre-compute and export to `stats.json`:**
- Bucket A: tenure 1–12 (new customers, highest churn)
- Bucket B: tenure 13–24
- Bucket C: tenure 25–48
- Bucket D: tenure 49+ (loyal customers, lowest churn)

**Test — `test_bst`:**
```
ASSERT: after inserting all customers, rangeQuery(1, 12) count matches
        manual filter of CSV for tenure between 1 and 12
ASSERT: churnRateInRange(1, 12) is between 0.0 and 1.0
ASSERT: churnRateInRange(1, 12) > churnRateInRange(49, 999)
        (new customers churn more than loyal ones — validates correctness)
ASSERT: rangeQuery(0, 999) count == total customer count
```

### 4.5 Module 4 — `queue_processor`

**Purpose:** Simulate a customer ingestion pipeline. All customers are enqueued. The processor dequeues each one, applies feature engineering in the correct order (determined by the Graph in Module 5), and routes them to the HashTable and BST.

**Interface:**
```cpp
class CustomerQueue {
public:
    void enqueue(const Customer& c);
    Customer dequeue();
    bool isEmpty() const;
    size_t size() const;
};
```

**Why this structure:** Models how a production system handles streaming or batch customer data. Enforces that every customer passes through the same processing pipeline. Makes the system extensible — adding a new preprocessing step means adding it to the dequeue loop, not modifying every downstream consumer.

**Test — `test_queue`:**
```
ASSERT: enqueue 5 customers, dequeue returns them in FIFO order
ASSERT: isEmpty() true after dequeuing all elements
ASSERT: processing all 7043 customers through queue leaves HashTable
        and BST both at size 7043
```

### 4.6 Module 5 — `graph` (Feature Dependency Graph)

**Purpose:** Model feature computation dependencies as a directed graph. Nodes are feature names. Directed edges mean "must be computed before". Run topological sort to get the correct computation order.

**Feature dependency edges:**
```
tenure          → tenureNorm          (normalize after loading)
monthlyCharges  → monthlyChargesNorm  (normalize after loading)
monthlyCharges  → totalCharges        (totalCharges = monthlyCharges × tenure for missing values)
tenure          → totalCharges
totalCharges    → totalChargesNorm
```

**Interface:**
```cpp
class FeatureGraph {
public:
    void addNode(const std::string& feature);
    void addEdge(const std::string& from, const std::string& to);
    std::vector<std::string> topologicalSort();   // throws if cycle detected
};
```

**Why this structure:** Prevents computing `totalChargesNorm` before `totalCharges` is imputed. In this dataset, some `TotalCharges` values are missing — we derive them from `tenure × monthlyCharges`. The topological sort guarantees derivation happens before normalization.

**Test — `test_graph`:**
```
ASSERT: topologicalSort() returns a valid order where every node
        appears after all its dependencies
ASSERT: "totalCharges" appears before "totalChargesNorm" in the result
ASSERT: "monthlyCharges" appears before "totalCharges" in the result
ASSERT: adding a cycle edge causes topologicalSort() to throw
```

### 4.7 Module 6 — `vector_ops`

**Purpose:** Compute normalization parameters and apply min-max normalization on `monthlyCharges`, `totalCharges`, and `tenure`. Also compute summary statistics exported to `stats.json`.

**Functions:**
```cpp
struct NormParams {
    double min, max, mean, stddev;
};

NormParams computeStats(const std::vector<double>& values);
double minMaxNormalize(double val, double min, double max);
std::vector<double> extractField(const std::vector<Customer>& customers,
                                  std::function<double(const Customer&)> getter);
```

**Statistics to compute and export:**
- For `monthlyCharges`: min, max, mean, stddev, quartiles (Q1, Q2, Q3)
- For `totalCharges`: min, max, mean, stddev
- For `tenure`: min, max (always 0 and 72 in Telco dataset)
- Overall churn rate: total churned / total customers

### 4.8 Module 7 — `exporter`

**Purpose:** Write the final `telco_clean.csv` and `stats.json`.

**`telco_clean.csv` columns (exact, in this order):**
```
customerID, tenure, monthlyCharges, totalCharges, tenureNorm,
monthlyChargesNorm, totalChargesNorm, contract_month_to_month,
contract_one_year, contract_two_year, internet_dsl,
internet_fiber, internet_none, churn
```
> Note: Categorical fields are one-hot encoded here in C++. Python uses these directly for training.

**`stats.json` schema:**
```json
{
  "normalization": {
    "tenure":         { "min": 0, "max": 72, "mean": 0.0, "stddev": 0.0 },
    "monthlyCharges": { "min": 0.0, "max": 0.0, "mean": 0.0, "stddev": 0.0,
                        "q1": 0.0, "q2": 0.0, "q3": 0.0 },
    "totalCharges":   { "min": 0.0, "max": 0.0, "mean": 0.0, "stddev": 0.0 }
  },
  "dataset": {
    "total_customers": 0,
    "churned_count":   0,
    "retained_count":  0,
    "churn_rate":      0.0
  },
  "tenure_buckets": {
    "1_12":  { "count": 0, "churned": 0, "churn_rate": 0.0 },
    "13_24": { "count": 0, "churned": 0, "churn_rate": 0.0 },
    "25_48": { "count": 0, "churned": 0, "churn_rate": 0.0 },
    "49_plus":{ "count": 0, "churned": 0, "churn_rate": 0.0 }
  },
  "charge_quartile_churn": {
    "q1": 0.0,
    "q2": 0.0,
    "q3": 0.0,
    "q4": 0.0
  }
}
```

### 4.9 Module 8 — `main.cpp`

**Two modes:**

**Batch mode (called at startup):**
```bash
./preprocessor --batch --input ../../python/data/telco_raw.csv \
               --output-csv ../../python/data/telco_clean.csv \
               --output-stats ../../python/data/stats.json
```

**Single mode (called per prediction request):**
```bash
echo '{"customerID":"1234","tenure":5,...}' | \
  ./preprocessor --single
# stdout: {"customerID":"1234","tenureNorm":0.069,...}
```

### 4.10 `CMakeLists.txt`

```cmake
cmake_minimum_required(VERSION 3.15)
project(ChurnSightPreprocessor)
set(CMAKE_CXX_STANDARD 17)

# Main executable
add_executable(preprocessor
    src/main.cpp
    src/data_loader.cpp
    src/hash_table.cpp
    src/bst.cpp
    src/queue_processor.cpp
    src/graph.cpp
    src/vector_ops.cpp
    src/exporter.cpp
)
target_include_directories(preprocessor PRIVATE src)

# Tests (optional: requires GoogleTest)
# find_package(GTest REQUIRED)
# add_executable(run_tests tests/test_*.cpp ...)
# target_link_libraries(run_tests GTest::gtest_main)
```

### 4.11 `scripts/build_cpp.sh`

```bash
#!/bin/bash
set -e
cd cpp
mkdir -p build
cd build
cmake .. -DCMAKE_BUILD_TYPE=Release
make -j4
echo "C++ preprocessor built at cpp/build/preprocessor"
```

**[HUMAN CHECKPOINT 1]**
> Before proceeding to Phase 2:
> 1. Run `./scripts/build_cpp.sh` — confirm it compiles cleanly
> 2. Run `./cpp/build/preprocessor --batch ...` with the real CSV
> 3. Confirm `telco_clean.csv` has 7043 rows and correct columns
> 4. Confirm `stats.json` is valid JSON with all required fields
> 5. Spot-check 3 random customers: verify normalized values are in [0, 1]
> 6. All C++ unit tests pass
> 7. Commit: `[cpp] Phase 1 complete — preprocessor builds and produces correct output`

---

## 5. PHASE 2 — PYTHON ML BACKEND

**Branch:** `feature/python-ml`
**Goal:** Train three models, evaluate them, save artifacts

### 5.1 `requirements.txt`

```
fastapi==0.111.0
uvicorn[standard]==0.29.0
pandas==2.2.2
numpy==1.26.4
scikit-learn==1.4.2
joblib==1.4.2
python-dotenv==1.0.1
pytest==8.2.0
httpx==0.27.0
```

### 5.2 Module 1 — `ml/train.py`

**Inputs:** `python/data/telco_clean.csv`
**Outputs:** `models_saved/lr_model.pkl`, `dt_model.pkl`, `rf_model.pkl`

**Implementation steps (in order):**

```python
# Step 1: Load C++ output
df = pd.read_csv("data/telco_clean.csv")

# Step 2: Define feature matrix and target
# Features: all columns except customerID and churn
# Target: churn (0/1)
FEATURE_COLS = [
    "tenureNorm", "monthlyChargesNorm", "totalChargesNorm",
    "contract_month_to_month", "contract_one_year", "contract_two_year",
    "internet_dsl", "internet_fiber", "internet_none"
]
X = df[FEATURE_COLS]
y = df["churn"].astype(int)

# Step 3: Stratified train/test split (80/20)
# Stratified ensures class balance in both splits
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Step 4: Train models
models = {
    "lr":  LogisticRegression(max_iter=1000, random_state=42),
    "dt":  DecisionTreeClassifier(max_depth=6, random_state=42),
    "rf":  RandomForestClassifier(n_estimators=100, random_state=42)
}

# Step 5: Save each model
for name, model in models.items():
    model.fit(X_train, y_train)
    joblib.dump(model, f"models_saved/{name}_model.pkl")

# Step 6: Save feature column order (critical for prediction consistency)
joblib.dump(FEATURE_COLS, "models_saved/feature_cols.pkl")

# Step 7: Save test set for evaluation
X_test.to_csv("data/X_test.csv", index=False)
y_test.to_csv("data/y_test.csv", index=False)
```

**Note on encoding:** C++ already one-hot encoded the categorical columns. Python does NOT use sklearn encoders in this project. The `feature_cols.pkl` file ensures prediction at runtime uses the exact same column order as training.

### 5.3 Module 2 — `ml/evaluate.py`

**Inputs:** Trained models, `X_test.csv`, `y_test.csv`
**Outputs:** `data/evaluation.json`, `data/roc_data.json`

**Metrics to compute per model:**
- Accuracy
- Precision (weighted)
- Recall (weighted)
- F1 Score (weighted)
- ROC-AUC score
- Confusion matrix (as 2x2 list: `[[TN, FP], [FN, TP]]`)

**`evaluation.json` schema:**
```json
{
  "models": {
    "lr": {
      "name": "Logistic Regression",
      "accuracy": 0.0,
      "precision": 0.0,
      "recall": 0.0,
      "f1": 0.0,
      "roc_auc": 0.0,
      "confusion_matrix": [[0, 0], [0, 0]]
    },
    "dt": { ... },
    "rf": { ... }
  },
  "test_set_size": 0,
  "feature_count": 9,
  "generated_at": "ISO-8601 timestamp"
}
```

**`roc_data.json` schema:**
```json
{
  "lr": { "fpr": [0.0, ...], "tpr": [0.0, ...], "auc": 0.0 },
  "dt": { "fpr": [0.0, ...], "tpr": [0.0, ...], "auc": 0.0 },
  "rf": { "fpr": [0.0, ...], "tpr": [0.0, ...], "auc": 0.0 },
  "baseline": { "fpr": [0, 1], "tpr": [0, 1] }
}
```

### 5.4 Module 3 — `ml/pipeline.py`

**Purpose:** Load saved models and run inference. Called by API endpoints.

```python
class ChurnPredictor:
    def __init__(self):
        self.models = {
            "lr": joblib.load("models_saved/lr_model.pkl"),
            "dt": joblib.load("models_saved/dt_model.pkl"),
            "rf": joblib.load("models_saved/rf_model.pkl")
        }
        self.feature_cols = joblib.load("models_saved/feature_cols.pkl")

    def predict(self, customer_features: dict) -> dict:
        """
        customer_features: dict with keys matching feature_cols
        returns: predictions from all three models
        """
        # Build feature vector in correct column order
        row = [customer_features[col] for col in self.feature_cols]
        X = np.array(row).reshape(1, -1)

        results = {}
        for name, model in self.models.items():
            prob = model.predict_proba(X)[0][1]  # probability of churn
            pred = int(model.predict(X)[0])
            results[name] = {
                "churn_probability": round(float(prob), 4),
                "churn_prediction": pred,
                "label": "CHURN" if pred == 1 else "RETAIN"
            }
        return results
```

### 5.5 Module 4 — `services/cpp_bridge.py`

**Purpose:** Interface between Python and the C++ binary.

```python
import subprocess, json, os

CPP_BINARY = os.path.join(os.path.dirname(__file__),
                           "../../cpp/build/preprocessor")

def run_batch_preprocessing(raw_csv_path: str,
                             clean_csv_path: str,
                             stats_json_path: str) -> bool:
    """Run full batch preprocessing. Returns True on success."""
    result = subprocess.run([
        CPP_BINARY, "--batch",
        "--input",        raw_csv_path,
        "--output-csv",   clean_csv_path,
        "--output-stats", stats_json_path
    ], capture_output=True, text=True, timeout=30)
    return result.returncode == 0

def process_single_customer(customer_json: dict) -> dict:
    """Normalize a single customer dict via C++ binary. Returns normalized dict."""
    input_str = json.dumps(customer_json)
    result = subprocess.run([CPP_BINARY, "--single"],
                             input=input_str,
                             capture_output=True, text=True, timeout=5)
    if result.returncode != 0:
        raise RuntimeError(f"C++ single-mode error: {result.stderr}")
    return json.loads(result.stdout)
```

### 5.6 Test — `tests/test_ml_pipeline.py`

```python
# Expected minimum thresholds (validate data quality and model sanity)
def test_logistic_regression_accuracy():
    # LR should achieve > 75% accuracy on Telco dataset
    assert metrics["lr"]["accuracy"] > 0.75

def test_random_forest_best_accuracy():
    # RF should outperform LR on accuracy
    assert metrics["rf"]["accuracy"] >= metrics["lr"]["accuracy"]

def test_roc_auc_above_baseline():
    # All models must beat random (0.5)
    for model in ["lr", "dt", "rf"]:
        assert metrics[model]["roc_auc"] > 0.70

def test_evaluation_json_schema():
    # All required keys present
    for model in ["lr", "dt", "rf"]:
        for key in ["accuracy", "precision", "recall", "f1",
                    "roc_auc", "confusion_matrix"]:
            assert key in metrics[model]

def test_predictor_returns_all_models():
    predictor = ChurnPredictor()
    result = predictor.predict({
        "tenureNorm": 0.1, "monthlyChargesNorm": 0.5,
        "totalChargesNorm": 0.05,
        "contract_month_to_month": 1, "contract_one_year": 0,
        "contract_two_year": 0,
        "internet_dsl": 0, "internet_fiber": 1, "internet_none": 0
    })
    assert set(result.keys()) == {"lr", "dt", "rf"}
    for m in result.values():
        assert 0.0 <= m["churn_probability"] <= 1.0
```

**`scripts/train_models.sh`:**
```bash
#!/bin/bash
set -e
cd python
pip install -r requirements.txt
python ml/train.py
python ml/evaluate.py
echo "Models trained. Check data/evaluation.json for metrics."
```

**[HUMAN CHECKPOINT 2]**
> Before proceeding to Phase 3:
> 1. Run `./scripts/train_models.sh`
> 2. Confirm all three `.pkl` files exist in `models_saved/`
> 3. Check `evaluation.json` — LR accuracy should be ~79–81%, RF ~80–83%
> 4. Check `roc_data.json` — verify it has fpr/tpr arrays
> 5. Run `pytest python/tests/test_ml_pipeline.py -v` — all tests pass
> 6. Commit: `[python] Phase 2 complete — models trained and evaluated`

---

## 6. PHASE 3 — FASTAPI ENDPOINTS

**Branch:** `feature/api-endpoints`
**Goal:** Expose all data as REST API. Lock the Python–Frontend contract.

### 6.1 `main.py`

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import predict, models, analytics, data
from ml.pipeline import ChurnPredictor
import json, os

app = FastAPI(title="ChurnSight API", version="1.0.0")

# CORS — allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load predictor and static data once at startup
@app.on_event("startup")
async def startup():
    app.state.predictor = ChurnPredictor()
    with open("data/stats.json") as f:
        app.state.stats = json.load(f)
    with open("data/evaluation.json") as f:
        app.state.evaluation = json.load(f)
    with open("data/roc_data.json") as f:
        app.state.roc_data = json.load(f)

app.include_router(predict.router,   prefix="/api")
app.include_router(models.router,    prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(data.router,      prefix="/api")

@app.get("/api/health")
def health():
    return {"status": "ok", "models_loaded": True}
```

### 6.2 Endpoint Specifications

#### `POST /api/predict`

**Request body:**
```json
{
  "tenure": 5,
  "monthlyCharges": 70.50,
  "totalCharges": 352.50,
  "contract": "Month-to-month",
  "internetService": "Fiber optic",
  "paymentMethod": "Electronic check"
}
```
> Note: Raw values (not normalized). The endpoint calls `cpp_bridge.process_single_customer()` to normalize, then calls `ChurnPredictor.predict()`.

**Response:**
```json
{
  "status": "ok",
  "data": {
    "predictions": {
      "lr": { "churn_probability": 0.73, "churn_prediction": 1, "label": "CHURN" },
      "dt": { "churn_probability": 0.68, "churn_prediction": 1, "label": "CHURN" },
      "rf": { "churn_probability": 0.71, "churn_prediction": 1, "label": "CHURN" }
    },
    "consensus": "CHURN",
    "highest_probability": 0.73,
    "highest_probability_model": "lr",
    "input_features": { ... }
  }
}
```

#### `GET /api/models/compare`

**Response:** Returns `evaluation.json` contents under `"data"` key.

#### `GET /api/analytics/summary`

**Response:** Returns churn rate, churn distribution, tenure bucket stats, charge quartile stats — all sourced from `stats.json`.

#### `GET /api/analytics/roc`

**Response:** Returns `roc_data.json` contents.

#### `GET /api/data/explore`

**Query params:** `?page=1&page_size=50&search=customerID`

**Response:**
```json
{
  "status": "ok",
  "data": {
    "rows": [ { "customerID": "...", "tenure": 5, ... } ],
    "total": 7043,
    "page": 1,
    "page_size": 50,
    "total_pages": 141
  }
}
```

### 6.3 Tests — `tests/test_endpoints.py`

```python
# Use FastAPI TestClient for all tests
from fastapi.testclient import TestClient
from main import app
client = TestClient(app)

def test_health():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

def test_predict_valid_customer():
    payload = {
        "tenure": 5, "monthlyCharges": 70.50, "totalCharges": 352.50,
        "contract": "Month-to-month", "internetService": "Fiber optic",
        "paymentMethod": "Electronic check"
    }
    r = client.post("/api/predict", json=payload)
    assert r.status_code == 200
    data = r.json()["data"]
    assert "predictions" in data
    assert set(data["predictions"].keys()) == {"lr", "dt", "rf"}
    assert 0.0 <= data["predictions"]["lr"]["churn_probability"] <= 1.0

def test_models_compare_schema():
    r = client.get("/api/models/compare")
    assert r.status_code == 200
    models = r.json()["data"]["models"]
    for m in ["lr", "dt", "rf"]:
        assert "accuracy" in models[m]
        assert "roc_auc" in models[m]

def test_analytics_summary_schema():
    r = client.get("/api/analytics/summary")
    assert r.status_code == 200
    data = r.json()["data"]
    assert "churn_rate" in data["dataset"]
    assert "1_12" in data["tenure_buckets"]

def test_data_explore_pagination():
    r = client.get("/api/data/explore?page=1&page_size=10")
    assert r.status_code == 200
    data = r.json()["data"]
    assert len(data["rows"]) == 10
    assert data["total"] == 7043
```

**[HUMAN CHECKPOINT 3]**
> Before proceeding to Phase 4:
> 1. Run `uvicorn main:app --reload` from `python/`
> 2. Open `http://localhost:8000/docs` — verify all endpoints appear
> 3. Test each endpoint manually in the Swagger UI
> 4. Run `pytest python/tests/test_endpoints.py -v` — all pass
> 5. Fill `docs/API.md` with the finalized endpoint specs
> 6. Commit: `[python] Phase 3 complete — all API endpoints verified`

---

## 7. PHASE 4 — REACT FRONTEND DASHBOARD

**Branch:** `feature/frontend-dashboard`
**Goal:** Build the full interactive UI consuming the Python API.

### 7.1 Setup

```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install axios recharts react-router-dom tailwindcss
npx tailwindcss init
```

### 7.2 `vite.config.js`

```javascript
export default {
  server: {
    proxy: {
      '/api': 'http://localhost:8000'
    }
  }
}
```

### 7.3 `src/api/api.js`

This is the **only** file that knows endpoint URLs. Every component imports from here.

```javascript
import axios from 'axios';

const BASE = import.meta.env.VITE_API_BASE_URL || '';
const client = axios.create({ baseURL: BASE });

export const API = {
  predict:         (data) => client.post('/api/predict', data),
  modelCompare:    ()     => client.get('/api/models/compare'),
  analyticsSummary:()     => client.get('/api/analytics/summary'),
  analyticsROC:    ()     => client.get('/api/analytics/roc'),
  dataExplore:     (page, pageSize, search) =>
                            client.get('/api/data/explore', {
                              params: { page, page_size: pageSize, search }
                            }),
  health:          ()     => client.get('/api/health'),
};
```

### 7.4 Component Build Order

Build in this exact order. Each component uses mock data first, then replace mock with real API call once verified.

#### Component 1 — `ModelComparisonTable.jsx`

**Data source:** `API.modelCompare()`
**Displays:** Table with columns: Model | Accuracy | Precision | Recall | F1 | ROC-AUC
**Behavior:** Highlight the best value in each column (green background). Show LR, DT, RF as rows.

#### Component 2 — `ChurnPieChart.jsx`

**Data source:** `API.analyticsSummary()` → `data.dataset`
**Displays:** Pie chart: Churned (%) vs Retained (%). Use Recharts `PieChart`.
**Colors:** Churned = #EF4444 (red), Retained = #22C55E (green)

#### Component 3 — `TenureBarChart.jsx`

**Data source:** `API.analyticsSummary()` → `data.tenure_buckets`
**Displays:** Bar chart with 4 bars, X-axis = tenure buckets, Y-axis = churn rate (0–100%)
**Note:** This data comes directly from the C++ BST range queries — make this visible in the UI with a small label: "Powered by C++ BST range query"

#### Component 4 — `ChargesAreaChart.jsx`

**Data source:** `API.analyticsSummary()` → `data.charge_quartile_churn`
**Displays:** Area chart, X-axis = charge quartile (Q1–Q4), Y-axis = churn rate

#### Component 5 — `ROCCurveChart.jsx`

**Data source:** `API.analyticsROC()`
**Displays:** Line chart. Three lines (LR, DT, RF). Diagonal baseline (dashed). Legend shows AUC per model.
**Use Recharts `LineChart`.** X-axis = FPR, Y-axis = TPR. Each model a different color.

#### Component 6 — `DataTable.jsx`

**Data source:** `API.dataExplore(page, pageSize, search)`
**Displays:** Paginated table. Churned rows highlighted red. CustomerID column is searchable.
**Columns:** customerID | tenure | monthlyCharges | totalCharges | contract | churn

#### Component 7 — `PredictionForm.jsx` (most complex — build last)

**Form fields:**
```
tenure (number input, 0–72)
monthlyCharges (number input)
totalCharges (number input, auto-calculated hint: tenure × monthly)
contract (select: Month-to-month | One year | Two year)
internetService (select: DSL | Fiber optic | No)
paymentMethod (select: Electronic check | Mailed check | Bank transfer | Credit card)
```

**On submit:**
1. Call `API.predict(formData)`
2. Display `<PredictionResult />` with churn probability gauge per model
3. Display `<RetentionCard />` with recommendations

#### Component 8 — `RetentionCard.jsx`

**Data source:** Prediction result from `/predict` + form input values
**Logic (in `utils/recommendations.js`):**

```javascript
export function getRecommendations(formData, prediction) {
  const recommendations = [];
  const prob = prediction.predictions.rf.churn_probability;

  if (prob > 0.6) {
    if (formData.contract === "Month-to-month") {
      recommendations.push({
        priority: "HIGH",
        action: "Offer 20% discount on annual contract upgrade",
        reason: "Month-to-month customers are 3x more likely to churn"
      });
    }
    if (formData.tenure < 12) {
      recommendations.push({
        priority: "HIGH",
        action: "Assign dedicated onboarding support for first 3 months",
        reason: "New customers (< 12 months) have the highest churn rate"
      });
    }
    if (formData.internetService === "Fiber optic") {
      recommendations.push({
        priority: "MEDIUM",
        action: "Proactively offer technical check-up or service upgrade",
        reason: "Fiber optic customers show higher churn — may indicate service issues"
      });
    }
  }

  if (prob <= 0.4) {
    recommendations.push({
      priority: "LOW",
      action: "Customer is low-risk. Consider upsell opportunity.",
      reason: "Loyal customers are good candidates for premium service offers"
    });
  }

  return recommendations;
}
```

### 7.5 Page Layout

```
App.jsx (React Router)
├── /               → Dashboard.jsx (overview cards + quick stats)
├── /predict        → Predict.jsx (PredictionForm + PredictionResult + RetentionCard)
├── /analytics      → Analytics.jsx (all 4 charts + ROC curve)
└── /data           → DataExplorer.jsx (DataTable)
```

### 7.6 Frontend Build Verification

Test each component with mock data matching the API schema before connecting to live API. Mock data files go in `src/api/mockData.js` during development and are deleted after swapping to real API calls.

**[HUMAN CHECKPOINT 4]**
> Before proceeding to Phase 5:
> 1. Start both backend (`uvicorn`) and frontend (`npm run dev`) simultaneously
> 2. Fill out prediction form with a real customer's data — confirm prediction displays
> 3. Navigate to analytics — confirm all 4 charts render with real data (not empty)
> 4. Navigate to data explorer — confirm table shows 7043 rows, pagination works
> 5. Check browser console — zero errors, zero failed API calls
> 6. Commit: `[frontend] Phase 4 complete — all components connected to live API`

---

## 8. PHASE 5 — INTEGRATION TESTING

**Goal:** Verify the full system works as one unit. No mocks. No shortcuts.

### 8.1 Data Integrity Test

```bash
# Run C++ preprocessor on full dataset
./cpp/build/preprocessor --batch \
  --input python/data/telco_raw.csv \
  --output-csv python/data/telco_clean.csv \
  --output-stats python/data/stats.json

# Verify output
python3 -c "
import pandas as pd, json
df = pd.read_csv('python/data/telco_clean.csv')
assert len(df) == 7043, 'Row count mismatch'
assert df.isnull().sum().sum() == 0, 'Null values in clean CSV'
assert df['tenureNorm'].between(0, 1).all(), 'Tenure norm out of range'
assert df['monthlyChargesNorm'].between(0, 1).all(), 'Charges norm out of range'
print('Data integrity: PASS')
"
```

### 8.2 API Contract Test

```bash
# Start backend in one terminal
cd python && uvicorn main:app

# Run full endpoint test suite
pytest python/tests/ -v

# Manual curl tests
curl -s http://localhost:8000/api/health | python3 -m json.tool
curl -s http://localhost:8000/api/models/compare | python3 -m json.tool
curl -s http://localhost:8000/api/analytics/summary | python3 -m json.tool
curl -s -X POST http://localhost:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"tenure":5,"monthlyCharges":70.50,"totalCharges":352.50,
       "contract":"Month-to-month","internetService":"Fiber optic",
       "paymentMethod":"Electronic check"}' | python3 -m json.tool
```

### 8.3 ML Accuracy Regression Test

```bash
python3 -c "
import json
with open('python/data/evaluation.json') as f:
    eval_data = json.load(f)
models = eval_data['models']
assert models['lr']['accuracy'] > 0.75,   'LR accuracy too low'
assert models['rf']['roc_auc'] > 0.78,    'RF ROC-AUC too low'
assert models['lr']['roc_auc'] > 0.70,    'LR ROC-AUC too low'
assert models['rf']['accuracy'] >= models['lr']['accuracy'] - 0.02, 'RF should match or beat LR'
print('ML accuracy regression: PASS')
"
```

### 8.4 Full Stack Prediction Path Test

Manually test this exact sequence:
1. Open `http://localhost:5173/predict`
2. Enter: tenure=5, monthlyCharges=89.10, totalCharges=445.50, contract=Month-to-month, internetService=Fiber optic, paymentMethod=Electronic check
3. Click Predict
4. **Expect:** All three models predict CHURN with probability > 0.60
5. **Expect:** Retention recommendations appear (offer annual contract)
6. Open browser DevTools → Network tab
7. Confirm `/api/predict` returned 200 with valid JSON
8. Confirm no 4xx or 5xx responses anywhere

### 8.5 Performance Test

```bash
# Install locust: pip install locust
# Create locustfile.py in project root:
cat > locustfile.py << 'EOF'
from locust import HttpUser, task, between

class ChurnSightUser(HttpUser):
    wait_time = between(0.1, 0.5)

    @task(3)
    def predict(self):
        self.client.post("/api/predict", json={
            "tenure": 5, "monthlyCharges": 70.50, "totalCharges": 352.50,
            "contract": "Month-to-month", "internetService": "Fiber optic",
            "paymentMethod": "Electronic check"
        })

    @task(1)
    def analytics(self):
        self.client.get("/api/analytics/summary")
EOF

# Run with 50 concurrent users for 30 seconds
locust --headless -u 50 -r 10 --run-time 30s --host http://localhost:8000
# PASS criteria: p95 response time < 500ms, 0 failures
```

### 8.6 Resource and Memory Check

```bash
# Check C++ binary for memory leaks (Linux/Mac with valgrind)
valgrind --leak-check=full --error-exitcode=1 \
  ./cpp/build/preprocessor --batch \
  --input python/data/telco_raw.csv \
  --output-csv /tmp/test_clean.csv \
  --output-stats /tmp/test_stats.json
# PASS: 0 memory leaks

# Check Python memory during prediction load
python3 -c "
import tracemalloc
tracemalloc.start()
from ml.pipeline import ChurnPredictor
p = ChurnPredictor()
current, peak = tracemalloc.get_traced_memory()
print(f'Peak memory: {peak/1024/1024:.1f} MB')
assert peak < 200 * 1024 * 1024, 'Memory usage too high (>200MB)'
print('Memory check: PASS')
"
```

**[HUMAN CHECKPOINT 5 — FINAL]**
> 1. All tests in Sections 8.1–8.6 pass
> 2. Prediction form works end-to-end with real data
> 3. All charts display real data from C++ and Python
> 4. No console errors in browser
> 5. No memory leaks in C++
> 6. Performance test passes (p95 < 500ms)
> 7. Merge `dev` → `main`
> 8. Tag release: `git tag v1.0.0`

---

## 9. DEPLOYMENT & GIT HYGIENE

### 9.1 `scripts/start_all.sh`

```bash
#!/bin/bash
set -e

echo "=== ChurnSight Startup ==="

# Step 1: Build C++ preprocessor
echo "[1/5] Building C++ preprocessor..."
./scripts/build_cpp.sh

# Step 2: Run C++ batch preprocessing
echo "[2/5] Running C++ data preprocessing..."
./cpp/build/preprocessor --batch \
  --input python/data/telco_raw.csv \
  --output-csv python/data/telco_clean.csv \
  --output-stats python/data/stats.json

# Step 3: Train ML models (skip if .pkl files exist)
if [ ! -f "python/models_saved/lr_model.pkl" ]; then
  echo "[3/5] Training ML models (first run)..."
  cd python && python ml/train.py && python ml/evaluate.py && cd ..
else
  echo "[3/5] Skipping training — models already exist."
fi

# Step 4: Start Python backend
echo "[4/5] Starting FastAPI backend on port 8000..."
cd python && uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd ..

# Step 5: Start React frontend
echo "[5/5] Starting React frontend on port 5173..."
cd frontend && npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "=== ChurnSight is running ==="
echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:8000"
echo "API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all services."
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
```

### 9.2 `README.md` Required Sections

```markdown
# ChurnSight

ML-Powered Customer Churn Prediction System.
Stack: C++ (Data Structures) → Python FastAPI (ML) → React (Dashboard)

## Prerequisites
- CMake ≥ 3.15 and g++/clang++ with C++17 support
- Python 3.10+ and pip
- Node.js 18+ and npm

## Dataset Setup
1. Download Telco Customer Churn from Kaggle:
   https://www.kaggle.com/datasets/blastchar/telco-customer-churn
2. Rename the file to `telco_raw.csv`
3. Place it at: `python/data/telco_raw.csv`

## Quick Start
chmod +x scripts/*.sh
./scripts/start_all.sh

## Architecture
See docs/architecture.md

## API Documentation
Available at http://localhost:8000/docs when backend is running.
See also: docs/API.md
```

---

## 10. DATA CONTRACTS (FROZEN SCHEMAS)

> These schemas are frozen after Phase 1 and Phase 3 respectively. Agent must NOT modify them without creating a new checkpoint.

### 10.1 C++ → Python Contract (`telco_clean.csv`)

| Column | Type | Range | Description |
|---|---|---|---|
| `customerID` | string | — | Original Telco customer ID |
| `tenure` | int | 0–72 | Months as customer |
| `monthlyCharges` | float | 0–120 | Raw monthly charge |
| `totalCharges` | float | 0–9000 | Raw total charge (imputed if missing) |
| `tenureNorm` | float | 0.0–1.0 | Min-max normalized tenure |
| `monthlyChargesNorm` | float | 0.0–1.0 | Min-max normalized monthly charges |
| `totalChargesNorm` | float | 0.0–1.0 | Min-max normalized total charges |
| `contract_month_to_month` | int | 0 or 1 | One-hot: Month-to-month |
| `contract_one_year` | int | 0 or 1 | One-hot: One year |
| `contract_two_year` | int | 0 or 1 | One-hot: Two year |
| `internet_dsl` | int | 0 or 1 | One-hot: DSL |
| `internet_fiber` | int | 0 or 1 | One-hot: Fiber optic |
| `internet_none` | int | 0 or 1 | One-hot: No internet |
| `churn` | int | 0 or 1 | Target: 1 = churned |

### 10.2 Python → Frontend Contract (API Response Envelope)

All successful responses:
```json
{ "status": "ok", "data": { ... } }
```

All error responses:
```json
{ "status": "error", "message": "Human-readable description", "code": 400 }
```

---

## 11. AGENT RULES & CONSTRAINTS

> The AI agent building this project must follow these rules without exception.

1. **Read before writing.** Read this entire document before producing any code. Then read the relevant Phase section before coding that phase.

2. **One phase at a time.** Do not begin Phase N+1 until the human has approved Checkpoint N. Do not skip checkpoints.

3. **Never break layer contracts.** The C++ output schema (Section 10.1) and the API response envelope (Section 10.2) are frozen after their respective phases. Any modification requires explicit human approval.

4. **No secrets in code.** API keys, database passwords, and environment-specific URLs go in `.env` files. `.env` is always in `.gitignore`. Use `.env.example` with placeholder values for documentation.

5. **Test before moving on.** Every module specifies its tests. Run them. Do not proceed to the next module if tests fail.

6. **Commit at every checkpoint.** Use the commit message format: `[layer][module] description`. Squash experimental commits. Checkpoint commits go directly to the feature branch.

7. **Mock data is temporary.** Frontend mock data is only for initial component development. Delete mock data files before the Phase 4 checkpoint.

8. **C++ binary path is relative.** The path to the compiled preprocessor must use `os.path` relative resolution in `cpp_bridge.py`. Never hardcode an absolute path.

9. **Column order is sacred.** The `feature_cols.pkl` file defines the exact feature order for all prediction calls. Never reorder or rename these columns after Phase 2 training.

10. **No model retraining via API.** The `/predict` endpoint only runs inference on saved models. There is no endpoint for retraining. Retraining is done by manually running `train.py`.

11. **All charts handle empty data gracefully.** If an API call fails or returns empty, charts must show a loading state or "No data available" message — never crash the UI.

12. **Document what you build.** After completing each phase, update the relevant doc file: Phase 1 → `docs/schema.md`, Phase 3 → `docs/API.md`.

---

*ChurnSight Agent Blueprint — Version 1.0*
*Generated for supervised AI-assisted development.*
*Human must approve every checkpoint before the agent proceeds.*
