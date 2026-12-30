import hashlib
import re
import unicodedata
from urllib.parse import urlparse

import numpy as np
import pandas as pd


ALIASES = {
    'name': {'nome', 'name', 'estabelecimento', 'empresa', 'business', 'razao social'},
    'category': {'categoria', 'segmento', 'category', 'segment', 'ramo'},
    'phone': {'telefone', 'phone', 'numero', 'celular', 'whatsapp', 'contato'},
    'email': {'email', 'e mail', 'correio eletronico'},
    'website': {'website', 'site', 'url', 'dominio', 'web site'},
    'instagram': {'instagram', 'rede social', 'social', 'instagram url'},
    'address': {'endereco', 'address', 'logradouro'},
    'city': {'cidade', 'city', 'municipio', 'município'},
    'state': {'estado', 'uf', 'state'},
    'rating': {'avaliacao', 'rating', 'nota', 'classificacao'},
}


def clean_header(value):
    text = unicodedata.normalize('NFKD', str(value)).encode('ascii', 'ignore').decode('ascii').lower().strip()
    return re.sub(r'[^a-z0-9]+', ' ', text).strip()


def normalize_phone(value):
    digits = re.sub(r'\D', '', str(value or ''))
    if digits.startswith('55') and len(digits) >= 12:
        digits = digits[2:]
    return digits


def normalize_website(value):
    value = str(value or '').strip()
    if not value:
        return ''
    if not re.match(r'^https?://', value, flags=re.I):
        value = f'https://{value}'
    parsed = urlparse(value)
    host = (parsed.netloc or parsed.path.split('/')[0]).lower().removeprefix('www.')
    if not host or '.' not in host or ' ' in host:
        return ''
    return f'https://{host}'


def normalize_rows(frame):
    lookup = {}
    for original in frame.columns:
        header = clean_header(original)
        for field, aliases in ALIASES.items():
            if header in {clean_header(alias) for alias in aliases}:
                lookup.setdefault(field, original)
                break
    if 'name' not in lookup:
        raise ValueError('Coluna obrigatória "nome" não encontrada. Use nome, name ou estabelecimento.')

    data = pd.DataFrame(index=frame.index)
    for field in ALIASES:
        source = lookup.get(field)
        data[field] = frame[source].fillna('').astype(str).str.strip() if source else ''
    data['name'] = data['name'].str.replace(r'\s+', ' ', regex=True).str.strip()
    data['category'] = data['category'].str.replace(r'\s+', ' ', regex=True).str.strip().str.title()
    data['city'] = data['city'].str.replace(r'\s+', ' ', regex=True).str.strip().str.title()
    data['state'] = data['state'].str.strip().str.upper()
    data['phone'] = data['phone'].map(normalize_phone)
    data['website'] = data['website'].map(normalize_website)
    data['email'] = data['email'].str.strip().str.lower()
    valid_email = data['email'].str.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+')
    data.loc[data['email'].ne('') & ~valid_email, 'email'] = ''
    data['instagram'] = data['instagram'].str.strip().str.removeprefix('@')
    data['address'] = data['address'].str.replace(r'\s+', ' ', regex=True).str.strip()
    data['rating'] = pd.to_numeric(data['rating'].str.replace(',', '.', regex=False), errors='coerce')
    data.loc[~data['rating'].between(0, 5), 'rating'] = np.nan
    valid = data['name'].ne('')
    return data, valid, lookup


def deduplication_key(row):
    name = clean_header(row['name'])
    phone = normalize_phone(row['phone'])
    city = clean_header(row['city'])
    state = clean_header(row['state'])
    identity = f'name:{name}|phone:{phone}' if phone else f'name:{name}|city:{city}|state:{state}'
    return hashlib.sha256(identity.encode('utf-8')).hexdigest()
