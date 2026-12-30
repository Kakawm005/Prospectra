import csv
import io

import pandas as pd


SUPPORTED_ENCODINGS = ('utf-8-sig', 'utf-8', 'cp1252', 'latin-1')
DELIMITERS = (',', ';', '\t', '|')


def read_csv_upload(uploaded_file):
    raw = uploaded_file.read()
    decoded = None
    encoding = None
    for candidate in SUPPORTED_ENCODINGS:
        try:
            decoded = raw.decode(candidate)
            encoding = candidate
            break
        except UnicodeDecodeError:
            continue
    if decoded is None:
        raise ValueError('Não foi possível identificar a codificação do arquivo. Salve como UTF-8 ou CSV do Excel.')
    sample = decoded[:8192]
    try:
        delimiter = csv.Sniffer().sniff(sample, delimiters=''.join(DELIMITERS)).delimiter
    except csv.Error:
        first_line = sample.splitlines()[0] if sample.splitlines() else ''
        delimiter = max(DELIMITERS, key=lambda item: first_line.count(item))
    malformed_rows = []
    try:
        frame = pd.read_csv(io.StringIO(decoded), sep=delimiter, dtype='string', keep_default_na=False, on_bad_lines=lambda row: malformed_rows.append(row), engine='python')
    except (pd.errors.ParserError, UnicodeError, ValueError) as exc:
        raise ValueError(f'Não foi possível interpretar o CSV: {exc}') from exc
    if frame.empty and len(frame.columns) == 0:
        raise ValueError('O arquivo CSV está vazio ou não contém cabeçalho.')
    return frame, encoding, delimiter, len(malformed_rows)
