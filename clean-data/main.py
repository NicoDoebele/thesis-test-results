import pandas as pd
import json

def unmarshal_dynamo(node):
    """Recursively strips DynamoDB type descriptors ('M', 'S', 'N') to clean JSON."""
    if isinstance(node, dict):
        # Check if the dictionary acts as a DynamoDB type wrapper
        if len(node) == 1:
            key = list(node.keys())[0]
            val = node[key]
            
            if key == 'S':
                return str(val)
            elif key == 'N':
                return float(val) if '.' in str(val) else int(val)
            elif key == 'M':
                return {k: unmarshal_dynamo(v) for k, v in val.items()}
            elif key == 'L':
                return [unmarshal_dynamo(i) for i in val]
            elif key == 'BOOL':
                return bool(val)
            elif key == 'NULL':
                return None
                
        # If it doesn't match single-key wrapper, process it as a normal dictionary
        return {k: unmarshal_dynamo(v) for k, v in node.items()}
        
    elif isinstance(node, list):
        return [unmarshal_dynamo(i) for i in node]
    else:
        return node

def parse_and_clean_json(val):
    """Parses stringified JSON and removes DynamoDB formatting."""
    if pd.isna(val) or not isinstance(val, str):
        return val
    try:
        parsed = json.loads(val)
        return unmarshal_dynamo(parsed)
    except Exception:
        return val

def to_epoch_ms(val):
    """Converts a time string into milliseconds since epoch."""
    if pd.isna(val):
        return None
    try:
        # Convert to epoch timestamp and multiply to get milliseconds
        return int(pd.to_datetime(val).timestamp() * 1000)
    except Exception:
        return val

def structure_csv_to_json(input_filepath, output_filepath):
    df = pd.read_csv(input_filepath)
    restructured_data = []

    for _, row in df.iterrows():
        item = {
            "vehicleCallsign": row.get('callSignature'),
            "vehicleLocation": {
                "accuracy": row.get('accuracy'),
                "lat": row.get('latitude'),
                "long": row.get('longitude')
            },
            "time": {
                "receivedAt": to_epoch_ms(row.get('receivedAt')),
                "recordedAt": to_epoch_ms(row.get('recordedAt'))
            },
            "eta": {
                "googleResponseAccurate": parse_and_clean_json(row.get('googleResponseAccurate')),
                "googleResponseNone": parse_and_clean_json(row.get('googleResponseNone')),
                "googleResponseOptimistic": parse_and_clean_json(row.get('googleResponseOptimistic'))
            }
        }
        restructured_data.append(item)

    with open(output_filepath, 'w') as f:
        json.dump(restructured_data, f, indent=2)
        
    print(f"Cleaned and structured data saved to {output_filepath}")

# Run the function
if __name__ == "__main__":
    structure_csv_to_json('results.csv', 'clean_results.json')