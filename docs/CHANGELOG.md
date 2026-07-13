# Changelog — Bilhar Arena

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

---

## [1.0.0] — 2026-07-04

### ✨ Adicionado
- **TV Experience:** Página standalone `tv.html` com 8 telas em rotação automática
  - Partida Atual, Próxima Partida, Chaveamento, Fases Finais, Rank #1/#2/#3, Patrocinadores
  - Suporte a TVs antigas (Chrome 25+) via JSON-P
  - Modo Campeão com animação de confete
  - Polling a cada 5s para atualização automática
- **API Pública:** Endpoints públicos para TV e página de torneio
  - JSON-P para compatibilidade com navegadores legados
  - Endpoint de torneio ativo (auto-detect)
- **Patrocinadores (Sponsors):** Módulo completo
  - CRUD com upload de logo via base64 (max 2MB)
  - Grade estática na TV
  - Ordenação e ativação/desativação
- **Segurança Reforçada:**
  - JWT com expiração de 30 minutos (era 24h)
  - Refresh Token com rotação (7 dias)
  - Rate Limiting no login (5 tentativas, bloqueio 15 min)
  - Secrets em variáveis de ambiente (.env.example)
  - Arquivo SECURITY.md na raiz do projeto
- **Documentação:** SECURITY.md com políticas de segurança

### 🐛 Corrigido
- LazyInitializationException ao serializar entidades JPA (adicionado @JsonIgnore em coleções lazy)
- Torneios retornavam 500 ao cadastrar jogador (agora retorna Map<String, Object>)
- Tela branca na TV (criada página standalone tv.html sem React)
- JSON.parse quebrava em Chrome 25 para payloads >1KB (substituído por JSON-P)
- Sponsor logo em base64 travava TV (truncado para >500 chars)
- Carrossel de patrocinadores era muito lento (substituído por grade estática)
- Badges #1/#2/#3 muito grandes (reduzido para fonte 18px, padding reduzido)
- Tabelas faltando no PostgreSQL (criação manual via docker exec)
- Container Docker não iniciava com JWT_SECRET vazio (adicionado fallback)
- Frontend Docker sem novas páginas (adicionado --no-cache no build)

### 🔧 Modificado
- **Torneios:** Controller agora retorna Map em vez de entidades JPA
- **init.sql:** Adicionadas tabelas sponsors e tournament_sponsors
- **docker-compose.yml:** JWT_SECRET com fallback, variáveis de ambiente
- **Frontend Docker:** Rebuild com --no-cache para incluir novas páginas

---

## [0.9.0] — 2026-07-02

### ✨ Adicionado
- Sistema de narração Ares com personalidade e variação de frases
- Torneios com bracket completo (geração, avanço, BYE, Fisher-Yates)
- Três modalidades: Par/Ímpar Jales-SP, 3 Bolas, Tampinhas Secretas
- Modo COMPLETO de partida com eventos (bolas, faltas, penalidades, pregos)
- Sistema de ranking ELO simplificado (K=32, base=1000)
- Autenticação JWT com login/register
- Design Cyberpunk Neon com Tailwind CSS
- Docker Compose completo (backend + frontend + PostgreSQL)

---

## [0.1.0] — 2026-05-20

### ✨ Adicionado
- Estrutura inicial do projeto Spring Boot + React
- Modelagem do banco de dados (12 entidades JPA)
- CRUD básico de jogadores
- Interface inicial com React Router
- Configuração Docker básica

---

*Formato: Sempre que houver mudança significativa, registre aqui.*
