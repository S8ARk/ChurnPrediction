# 🔮 ChurnSight: Telco Customer Churn Prediction & Analytics Platform

Welcome to **ChurnSight**! This project isn't just another machine learning script—it is a fiercely optimized, full-stack, enterprise-grade architecture dedicated to predicting customer churn in the telecommunications industry. 

By identifying at-risk customers early through a multi-algorithm consensus protocol, businesses can take proactive, data-driven measures to retain revenue and understand exact behavioral attrition patterns.

---

## 🌟 Project Objectives

The primary objectives of this massive full-stack undertaking are:

*   **Ultra-Fast Data Preprocessing:** Move away from slow scripting! We built a bespoke, purely object-oriented C++ engine utilizing Hash Tables, Binary Search Trees, and Topological Feature Graphs to parse CSV datasets and normalize variables at lightning speeds.
*   **Churn Prediction:** Develop accurate machine learning models (Logistic Regression, Decision Trees, Random Forests) capable of confidently classifying customers as potential churners or loyal retainers.
*   **Extensible API Layer:** Construct a robust Python `FastAPI` system that seamlessly bridges C++ binary capabilities directly into the hands of analytical frontends.
*   **Dynamic Data Exploration & UX:** Craft a stunning, responsive, and truly reactive "glassmorphism" frontend using `React` and `Vite`. We bring dry statistics to life through beautifully animated Recharts components and instantaneous inference forms perfectly oriented for human consumption.
*   **DevOps & Automation:** Formulate CI/CD pipelines via GitHub actions and write execution shell scripts to stand up the entire three-tier architecture fully autonomously.

---

## 🏗️ System Architecture & Data Flow

This application is structurally isolated into three highly specialized tiers operating in unison:

1.  **C++ Preprocessing Engine (`/cpp`)**: Computes heavy iterative operations on the raw dataset. It handles missing values, dynamically encodes categorical variables, and mathematically scales numerical features (outputting `stats.json` & `telco_clean.csv`).
2.  **Machine Learning & Inference Backend (`/python`)**: Consumes the C++ pipeline outputs to train the ML models. This tier exposes endpoints (e.g., `/predict`, `/models/compare`, `/analytics/summary`) through a high-performance `FastAPI` web server. 
3.  **React Dashboard UI (`/frontend`)**: A visually stunning, pure-CSS glassmorphism dashboard running on `Vite`. It allows real-time data exploration and live model-consensus evaluations.

**The Pipeline Flow**: 
`[Raw Telco CSV Data]` ➜ `[C++ OOP Preprocessor]` ➜ `[Normalized Data & Stats JSON]` ➜ `[Python Scikit-Learn Trainer]` ➜ `[FastAPI Inference Bridge]` ➜ `[React Glassmorphism UI]`

---

## 🔬 Model Building & Evaluation

We employed an ensemble of machine learning engines to ensure our predictions remain extremely robust:

*   **Logistic Regression:** A beautiful, fundamental classification model anchoring our predictions.
*   **Decision Tree Classifier:** Employed for mapping complex, non-linear operational boundaries.
*   **Random Forest:** A powerful ensemble model specifically geared towards incredible predictive accuracy and efficiency.

These models are automatically tested against rigorous Pytest suites to validate thresholds of Accuracy, Precision, Recall, and ROC curves before ever being exposed to the API layer!

---

## 🚀 How to Use & Replicate

Ready to launch the ecosystem locally? Follow these detailed steps to replicate our results!

### Prerequisites & Dependencies
*   **C++ Compiler**: MinGW-w64 or equivalent + CMake (For the preprocessing engine).
*   **Python Stack**: Python 3.10+, `fastapi`, `uvicorn`, `pandas`, `scikit-learn`, `pytest`
*   **Node.js Stack**: Node v18+, `vite`, `react`, `react-router-dom`, `recharts`, `framer-motion`, `axios`.

### 1. Build the C++ Engine
Navigate to the `cpp` directory and generate the analytics binary.
```bash
cd cpp/build
cmake .. -G "MinGW Makefiles" -DCMAKE_BUILD_TYPE=Release
mingw32-make -j4
```

### 2. Stand up the Python Backend
Fire up the Machine Learning FastAPI router on Port 8000.
```bash
cd python
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

### 3. Launch the React Web Frontend
In a secondary terminal, initialize the Vite module replacement server on Port 5173.
```bash
cd frontend
npm install
npm run dev
```

*(Note: If you run Linux/GitBash, you can execute the `./scripts/start_all.sh` file to autonomously boot the entire ecosystem in the background!)*

---

## 🔮 Future Enhancements

This project represents the ultimate starting point for battling telemetry customer churn. Future expansions could include:
*   Integrating external Deep Learning models like TensorFlow or LightGBM.
*   Scaling the FastAPI limits to manage highly concurrent live inference bursts utilizing Redis caches.
*   Linking the React UX to automated email alerts highlighting high-risk consumers for business retention teams.

---

### License
This project is licensed under the MIT License. Feel free to explore, branch, and expand the code!
