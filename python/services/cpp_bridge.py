import subprocess
import json
import os

CPP_BINARY = os.path.normpath(os.path.join(os.path.dirname(__file__),
                           "../../cpp/build/preprocessor.exe"))

if not os.path.exists(CPP_BINARY):
    CPP_BINARY = os.path.normpath(os.path.join(os.path.dirname(__file__),
                           "../../cpp/build/preprocessor"))

def run_batch_preprocessing(raw_csv_path: str,
                             clean_csv_path: str,
                             stats_json_path: str) -> bool:
    result = subprocess.run([
        CPP_BINARY, "--batch",
        "--input",        raw_csv_path,
        "--output-csv",   clean_csv_path,
        "--output-stats", stats_json_path
    ], capture_output=True, text=True, timeout=30)
    return result.returncode == 0

def process_single_customer(customer_json: dict) -> dict:
    input_str = json.dumps(customer_json)
    result = subprocess.run([CPP_BINARY, "--single"],
                             input=input_str,
                             capture_output=True, text=True, timeout=5)
    if result.returncode != 0:
        raise RuntimeError(f"C++ single-mode error: {result.stderr}")
    return json.loads(result.stdout)
