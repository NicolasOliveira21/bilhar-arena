-- Bilhar Arena - Database Initialization
-- Schema for the billiards/pool management platform
-- Auto-generated to match JPA entities — Leon, 2026-06-03

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Players table
CREATE TABLE IF NOT EXISTS players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    nickname VARCHAR(50) UNIQUE NOT NULL,
    city VARCHAR(100),
    state VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rulesets table
CREATE TABLE IF NOT EXISTS rulesets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    config TEXT NOT NULL DEFAULT '{}',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Matches table
CREATE TABLE IF NOT EXISTS matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mode VARCHAR(20) NOT NULL DEFAULT 'COMPLETO',
    ruleset_id UUID REFERENCES rulesets(id),
    player1_id UUID REFERENCES players(id) NOT NULL,
    player2_id UUID REFERENCES players(id) NOT NULL,
    winner_id UUID REFERENCES players(id),
    scores TEXT,
    fouls INTEGER,
    duration BIGINT,
    started_at TIMESTAMP,
    finished_at TIMESTAMP,
    finished BOOLEAN NOT NULL DEFAULT false
);

-- Match events
CREATE TABLE IF NOT EXISTS match_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL,
    player_id UUID REFERENCES players(id),
    ball_number INTEGER,
    penalty_type VARCHAR(50),
    penalty_value INTEGER DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rankings
CREATE TABLE IF NOT EXISTS rankings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES players(id) ON DELETE CASCADE,
    ranking_type VARCHAR(30) NOT NULL DEFAULT 'GERAL',
    points INTEGER NOT NULL DEFAULT 1000,
    wins INTEGER NOT NULL DEFAULT 0,
    losses INTEGER NOT NULL DEFAULT 0,
    streaks INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(player_id, ranking_type)
);

-- Statistics
CREATE TABLE IF NOT EXISTS statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES players(id) ON DELETE CASCADE UNIQUE,
    avg_duration DOUBLE PRECISION,
    fastest_win BIGINT,
    longest_match BIGINT,
    total_balls INTEGER DEFAULT 0,
    total_fouls INTEGER DEFAULT 0,
    pregos INTEGER DEFAULT 0,
    total_matches INTEGER DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tournaments
CREATE TABLE IF NOT EXISTS tournaments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    max_players INTEGER,
    min_players INTEGER DEFAULT 2,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tournament players (inscrições)
CREATE TABLE IF NOT EXISTS tournament_players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
    player_id UUID REFERENCES players(id) ON DELETE CASCADE,
    temp_nickname VARCHAR(50),
    temp_city VARCHAR(100),
    seed INTEGER,
    eliminated BOOLEAN NOT NULL DEFAULT false,
    final_position INTEGER,
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tournament_id, player_id)
);

-- Tournament rounds
CREATE TABLE IF NOT EXISTS tournament_rounds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
    round_number INTEGER NOT NULL,
    round_name VARCHAR(100),
    bracket_type VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tournament matches (bracket matches)
CREATE TABLE IF NOT EXISTS tournament_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    round_id UUID REFERENCES tournament_rounds(id) ON DELETE CASCADE,
    player_a_id UUID REFERENCES players(id),
    player_a_nickname VARCHAR(50),
    player_a_city VARCHAR(100),
    player_b_id UUID REFERENCES players(id),
    player_b_nickname VARCHAR(50),
    player_b_city VARCHAR(100),
    winner_id UUID REFERENCES players(id),
    winner_nickname VARCHAR(50),
    player_a_score VARCHAR(50),
    player_b_score VARCHAR(50),
    match_order INTEGER,
    next_match_id UUID,
    next_match_position VARCHAR(1),
    is_bye BOOLEAN DEFAULT false,
    finished BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    finished_at TIMESTAMP
);

-- Achievements (catalog)
DROP TABLE IF EXISTS player_achievements CASCADE;
DROP TABLE IF EXISTS achievements CASCADE;
CREATE TABLE IF NOT EXISTS achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50) NOT NULL,
    criteria TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Player achievements (unlocked per player)
CREATE TABLE IF NOT EXISTS player_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES players(id) ON DELETE CASCADE,
    achievement_id UUID REFERENCES achievements(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(player_id, achievement_id)
);

-- Design tokens (design system)
CREATE TABLE IF NOT EXISTS design_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    namespace VARCHAR(50) NOT NULL,
    token_key VARCHAR(100) NOT NULL,
    token_value VARCHAR(500) NOT NULL,
    type VARCHAR(30) NOT NULL,
    group_name VARCHAR(50) NOT NULL
);

-- Voice settings
CREATE TABLE IF NOT EXISTS voice_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES players(id) ON DELETE CASCADE UNIQUE,
    enabled BOOLEAN NOT NULL DEFAULT false,
    speed DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    pitch DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    voice VARCHAR(20) DEFAULT 'default',
    narrate_balls BOOLEAN DEFAULT true,
    narrate_fouls BOOLEAN DEFAULT true,
    narrate_pregos BOOLEAN DEFAULT true,
    narrate_results BOOLEAN DEFAULT true,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sponsors (TV Experience)
CREATE TABLE IF NOT EXISTS sponsors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    logo TEXT,
    website VARCHAR(500),
    display_order INTEGER DEFAULT 0,
    enabled BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tournament-Sponsor relationship
CREATE TABLE IF NOT EXISTS tournament_sponsors (
    tournament_id UUID NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    sponsor_id UUID NOT NULL REFERENCES sponsors(id) ON DELETE CASCADE,
    PRIMARY KEY (tournament_id, sponsor_id)
);

-- ============================================
-- Seed: Default rulesets
-- ============================================
INSERT INTO rulesets (name, type, config, description) VALUES
('Par/Ímpar Jales-SP', 'PAR_IMPAR', '{
    "jogadores": 2,
    "ultimaBola": 1,
    "bolasPorJogador": 7,
    "sequenciaObrigatoria": false,
    "grupoPar": [2,4,6,8,10,12,14],
    "grupoImpar": [3,5,7,9,11,13,15],
    "faltas": {
        "diretaBolaAdversario": {"penalidade": 2, "descricao": "Branca toca primeiro na bola adversaria"},
        "indiretaTabela": {"penalidade": 1, "descricao": "Branca toca tabela primeiro, depois bola adversaria"},
        "brancaForaMesa": {"penalidade": 1, "descricao": "Bola branca sai da mesa"},
        "coloridaForaMesa": {"penalidade": 1, "descricao": "Bola colorida sai da mesa"}
    },
    "ganhoDeBolas": "ORDEM_CRESCENTE",
    "pregoRegistrado": true
}', 'Modalidade tradicional de Jales-SP: Pares vs Impares, bola 1 final'),
('3 Bolas', 'TRES_BOLAS', '{
    "jogadores": 2,
    "bolasLivres": true,
    "ganhaQuemDerrubarUltima": true,
    "perdeVez": ["BRANCA_ENCAÇAPADA", "SEM_CONTATO"],
    "faltas": {}
}', 'Modalidade com 3 bolas livres, sem dono'),
('Tampinhas Secretas', 'TAMPINHAS_SECRETAS', '{
    "jogadoresMax": 5,
    "bolasPorJogador": 3,
    "totalBolas": 15,
    "distribuicaoSecreta": true,
    "pagamentoConfiguravel": true,
    "perdeVez": ["BRANCA_ENCAÇAPADA", "SEM_CONTATO"]
}', 'Cada jogador recebe 3 numeros secretos, ultimo a ter todas as bolas derrubadas perde');

-- ============================================
-- Seed: Default achievements catalog
-- ============================================
INSERT INTO achievements (name, description, icon, criteria) VALUES
('Primeira Vitória', 'Vença sua primeira partida', 'trophy', 'wins >= 1'),
('Rei das Bolas', 'Elimine 100 bolas', 'pool', 'total_balls >= 100'),
('Prego Mestre', 'Aplique 50 pregos', 'hammer', 'pregos >= 50'),
('Maratonista', 'Jogue 50 partidas', 'timer', 'total_matches >= 50');
