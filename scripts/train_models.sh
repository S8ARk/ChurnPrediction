#!/bin/bash
set -e
cd python
pip install -r requirements.txt
python ml/train.py
python ml/evaluate.py
echo "Models trained. Check data/evaluation.json for metrics."
