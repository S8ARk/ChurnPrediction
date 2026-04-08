import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

df = pd.read_csv("data/telco_clean.csv")

FEATURE_COLS = [
    "tenureNorm", "monthlyChargesNorm", "totalChargesNorm",
    "contract_month_to_month", "contract_one_year", "contract_two_year",
    "internet_dsl", "internet_fiber", "internet_none"
]
X = df[FEATURE_COLS]
y = df["churn"].astype(int)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

models = {
    "lr":  LogisticRegression(max_iter=1000, random_state=42),
    "dt":  DecisionTreeClassifier(max_depth=6, random_state=42),
    "rf":  RandomForestClassifier(n_estimators=100, random_state=42)
}

for name, model in models.items():
    model.fit(X_train, y_train)
    joblib.dump(model, f"models_saved/{name}_model.pkl")

joblib.dump(FEATURE_COLS, "models_saved/feature_cols.pkl")

X_test.to_csv("data/X_test.csv", index=False)
y_test.to_csv("data/y_test.csv", index=False)
