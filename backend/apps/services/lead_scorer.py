import numpy as np


def score_lead(establishment):
    breakdown = {
        'sem_website': 50 if establishment.website_status == 'no_website' else (35 if establishment.website_status == 'unverified' else 0),
        'telefone_disponivel': 20 if establishment.phone else 0,
        'email_disponivel': 10 if establishment.email else 0,
        'endereco_completo': 10 if establishment.address and establishment.city and establishment.state else 0,
        'rede_social_disponivel': 5 if establishment.instagram else 0,
        'categoria_identificada': 5 if establishment.category else 0,
    }
    score = int(np.clip(sum(breakdown.values()), 0, 100))
    return score, breakdown
