<div align="center">

# 🎱 Bilhar Arena

## Plataforma Brasileira de Gestão de Sinuca e Bilhar

**Solução completa para digitalização, gestão e transmissão de partidas e torneios de sinuca**

---

*Documento de Apresentação do Produto — v1.0.0 — Julho 2026*

---

</div>

---

## 1. – O Produto

O **Bilhar Arena** é um **sistema web profissional** desenvolvido para transformar a gestão de sinuca e bilhar brasileiro. Mais do que um simples aplicativo de pontuação, é uma **plataforma completa** que abrange desde o cadastro de jogadores até a transmissão ao vivo de torneios em TVs.

### 1.1 – Diferenciais Competitivos

| Diferencial | Descrição | Benefício |
|------------|-----------|-----------|
| **Regras Regionais** | Suporte nativo ao Par/Ímpar Jales-SP | Atende o principal formato jogado no interior paulista |
| **TV Experience** | Transmissão automática em TVs | Transforma qualquer TV em um painel de torneio profissional |
| **Narração Ares** | Voz automática PT-BR | Experiência imersiva sem locutor |
| **Zero Configuração** | Docker Compose → Pronto em 2 minutos | Não precisa de conhecimento técnico para usar |
| **Modo Offline** | Funciona em TVs de 2010 (Chrome 25+) | Compatível com equipamentos existentes |
| **Patrocinadores** | Exposição de marcas na TV | Monetização do estabelecimento |

### 1.2 – Problema que Resolve

**Antes do Bilhar Arena:**
- Cadastro de jogadores em cadernos ou planilhas
- Cálculo manual de ranking
- Torneios organizados no "olho" — brackets desenhados à mão
- Placar visível apenas para quem está perto da mesa
- Sem registro histórico de partidas

**Com o Bilhar Arena:**
- ✅ Cadastro digital com perfil completo e estatísticas
- ✅ Ranking ELO automático — sem cálculos manuais
- ✅ Torneios com bracket gerado automaticamente
- ✅ Transmissão ao vivo para TVs em 8 telas rotativas
- ✅ Histórico completo de todas as partidas e eventos

### 1.3 – Público-Alvo

| Segmento | Necessidade | Como o Bilhar Arena atende |
|----------|------------|---------------------------|
| **Bares e sinuqueiros** | Profissionalizar campeonatos | Torneios, ranking, TV Experience |
| **Ligas amadoras** | Organização e estatísticas | Partidas completas, ELO, histórico |
| **Jogadores** | Acompanhar desempenho | Perfil, estatísticas, conquistas |
| **Patrocinadores** | Visibilidade | Exposição na TV Experience |
| **Torcedores** | Acompanhar ao vivo | TV Experience e página pública |

---

## 2. – Visão do Produto

### 2.1 – Missão

Digitalizar e profissionalizar a gestão de sinuca brasileira, preservando as tradições regionais enquanto oferece tecnologia de ponta para donos de estabelecimentos, jogadores e torcedores.

### 2.2 – Visão

Ser a plataforma referência na gestão de sinuca amadora e profissional do Brasil até 2028, presente em bares, ligas e federações de todo o país.

### 2.3 – Valores

- **Tradição e tecnologia** — Respeitar as regras regionais enquanto inova
- **Acessibilidade** — Funciona em qualquer dispositivo, até TVs de 2010
- **Profissionalismo** — Transformar o jogo amador em experiência profissional
- **Comunidade** — Fortalecer a cultura da sinuca brasileira

---

## 3. – Funcionalidades Principais

### 3.1 – Gestão Completa de Jogadores

- Cadastro com nickname único, cidade e estado
- Perfil com foto, estatísticas e conquistas
- Criação rápida para jogadores não registrados (útil em torneios)

### 3.2 – Partidas em Dois Modos

| Característica | Modo COMPLETO | Modo RÁPIDO |
|---------------|---------------|-------------|
| Eventos detalhados | ✅ | ❌ |
| Turnos automáticos | ✅ | ❌ |
| Estatísticas de jogadores | ✅ | ❌ |
| Ideal para | Partidas casuais com amigos | Torneios e partidas rápidas |
| Tempo de registro | 1-2 minutos | 10 segundos |

### 3.3 – Três Modalidades de Jogo

1. **Par/Ímpar Jales-SP** — A modalidade principal, com regras da tradição local
2. **3 Bolas** — Partidas rápidas e dinâmicas
3. **Tampinhas Secretas** — Para até 5 jogadores, com distribuição secreta

### 3.4 – Sistema de Torneios

- **Criação:** Nome, descrição, número de jogadores
- **Inscrição:** Jogadores registrados ou temporários
- **Bracket:** Geração automática com seed aleatório
- **Avanço:** Automático com nextMatchId
- **Finalização:** Detecção automática de campeão
- **TV:** Modo Campeão com confete animado

### 3.5 – Ranking ELO

```
Base: 1000 pontos
Fator K: 32
Vitória: +16 pontos
Derrota: -16 pontos
Mínimo: 0 pontos (não negativo)
```

Rankings disponíveis: Geral, Regional, Mensal

### 3.6 – TV Experience

| Tela | Conteúdo | Tempo |
|------|----------|-------|
| 0 | Partida Atual — Jogador1 VS Jogador2 | 10s |
| 1 | Próxima Partida — Próximo confronto | 10s |
| 2 | Chaveamento Inicial — Oitavas + Quartas | 10s |
| 3 | Fases Finais — Semifinal + Final + Campeão | 10s |
| 4 | Rank #1 — 1º colocado (ouro) | 10s |
| 5 | Rank #2 — 2º colocado (prata) | 10s |
| 6 | Rank #3 — 3º colocado (bronze) | 10s |
| 7 | Patrocinadores — Todos em grade | 10s |

### 3.7 – Patrocinadores

- Cadastro completo com logo (base64, max 2MB)
- Grade estática na TV Experience
- Exposição na tela do Campeão

### 3.8 – Narração Ares

Sistema de narração automática em português brasileiro com:
- **5 variações** de frases para bolas encaçapadas
- **5 variações** para faltas
- **3 níveis** de entusiasmo no final da partida
- **Voz calma:** rate=0.82, pitch=0.90
- Narração por **ação do usuário** (nunca bulk)

---

## 4. – Arquitetura Tecnológica

### 4.1 – Stack

| Componente | Tecnologia | Finalidade |
|-----------|-----------|------------|
| **Linguagem Backend** | Java 21 | Performance e segurança |
| **Framework Backend** | Spring Boot 3.2 | APIs REST robustas |
| **ORM** | Spring Data JPA + Hibernate | Persistência flexível |
| **Auth** | JWT + BCrypt | Autenticação segura |
| **Frontend** | React 18 + TypeScript | Interface moderna e responsiva |
| **Build Frontend** | Vite 5 | Build rápido e eficiente |
| **Estilos** | Tailwind CSS 3 | Design system customizado |
| **Banco Dev** | H2 file-based | Desenvolvimento sem dependências |
| **Banco Prod** | PostgreSQL 16 | Performance e confiabilidade |
| **Infraestrutura** | Docker Compose | Deploy simplificado |
| **Proxy** | Nginx | Servidor web e proxy reverso |

### 4.2 – Arquitetura em Camadas

```
┌─────────────────────────────────────────────────────────────┐
│                   Interface do Usuário                       │
│  React 18 + TypeScript + Tailwind CSS                        │
│  Porta: 5173 (dev) / 3000 (Docker)                           │
├─────────────────────────────────────────────────────────────┤
│                    API REST (JSON)                            │
│  Nginx (proxy reverso) → Spring Boot → Service → Repository  │
├─────────────────────────────────────────────────────────────┤
│                  Banco de Dados                               │
│  H2 (desenvolvimento) / PostgreSQL 16 (produção)             │
└─────────────────────────────────────────────────────────────┘
```

### 4.3 – Segurança

- **Senhas:** Hash BCrypt (custo 10)
- **JWT Access Token:** 30 minutos de validade
- **Refresh Token:** 7 dias com rotação
- **Rate Limiting:** 5 tentativas falhas de login bloqueiam por 15 min
- **Secrets:** Em variáveis de ambiente (.env)
- **DDL:** validate em produção (impede alterações acidentais no schema)

---

## 5. – Diferenciais Técnicos

### 5.1 – Compatibilidade com TVs Antigas

O módulo TV Experience inclui uma **página standalone** (`tv.html`) que funciona em navegadores Chrome 25+ (SMART TVs de 2010). Utiliza **JSON-P** em vez de JSON.parse, que é quebrado no V8 3.17 para payloads >1KB.

### 5.2 – Docker Multi-Stage

As imagens Docker são otimizadas com multi-stage build:
- **Backend:** 530MB de build → 180MB de runtime (JRE leve)
- **Frontend:** 300MB de build → 40MB de runtime (nginx Alpine)

### 5.3 – Sistema de Turnos Inteligente

Controle de turno baseado em eventos:
- `BALL_POCKETED` → mesmo jogador continua
- `FOUL`/`PENALTY`/`PREGO` → troca de turno

---

## 6. – Casos de Uso

### 6.1 – Bar do Nico (Jales-SP)

**Cenário:** Bar de sinuca com 1 mesa, ~20 jogadores frequentes, torneios mensais.

**Antes:** Caderno para inscrições, bracket desenhado à mão, ranking no Excel.

**Depois:** 
- Jogadores cadastrados com perfil
- Torneios com bracket automático
- TV na parede mostrando partida atual e ranking
- Patrocinadores locais com exposição na TV

### 6.2 – Liga Amadora

**Cenário:** Liga com 4 mesas, 40 jogadores, partidas simultâneas.

**Potencial:** 
- Múltiplos torneios simultâneos
- Ranking geral e por modalidade
- Histórico completo de confrontos
- Página pública para torcedores acompanharem

---

## 7. – Como Executar

### Docker (Recomendado)

```bash
# Pré-requisito: Docker + Docker Compose
git clone https://github.com/seu-usuario/bilhar-arena.git
cd bilhar-arena
docker compose up --build -d
# Acesse: http://localhost:3000
```

### Desenvolvimento Local

```bash
# Terminal 1 — Backend
cd backend
mvn clean package -q -DskipTests
java -jar target/bilhar-arena-1.0.0.jar

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
# Acesse: http://localhost:5173
```

### Acessos Rápidos

| Serviço | URL |
|---------|-----|
| Painel Admin (Docker) | http://localhost:3000 |
| TV | http://localhost:3000/tv.html |
| Patrocinadores | http://localhost:3000/sponsors |
| API Direta | http://localhost:8082 |

---

## 8. – Modelo de Negócio

### Monetização (Futuro)

| Produto | Modelo | Preço Estimado |
|---------|--------|---------------|
| **Bilhar Arena PRO** | Assinatura mensal | R$ 49,90/mês |
| **Suporte Premium** | Plano anual | R$ 480/ano |
| **Patrocinadores** | Exposição na TV | Sob consulta |
| **Personalização** | Tema e logo customizados | R$ 299 (único) |

### Canais de Distribuição

- **GitHub:** Versão Open Source (Community Edition)
- **Site oficial:** Download e documentação
- **Marketplaces:** Parcerias com fornecedores de mesas de sinuca

---

## 9. – Roadmap

### Fase 1 — MVP ✅ (Julho 2026)
- [x] Cadastro e ranking de jogadores
- [x] Partidas, eventos e estatísticas
- [x] Três modalidades de jogo
- [x] Torneios com bracket
- [x] Autenticação JWT + BCrypt
- [x] TV Experience (8 telas, TVs antigas)
- [x] Patrocinadores
- [x] Docker Compose

### Fase 2 — Expansão 🚀 (Próximos meses)
- [ ] WebSockets para atualização em tempo real
- [ ] Múltiplas mesas simultâneas
- [ ] Aplicativo mobile (PWA)
- [ ] Módulo financeiro (entrada/saída por jogador)
- [ ] Notificações push
- [ ] Tema claro/escuro

### Fase 3 — Profissional 🌟
- [ ] API pública para terceiros
- [ ] Integração com redes sociais
- [ ] Transmissão ao vivo (streaming)
- [ ] Estatísticas avançadas com gráficos
- [ ] Multi-idiomas (Inglês, Espanhol)
- [ ] Versão SaaS multi-tenant

---

## 10. – Ficha Técnica

| Item | Detalhe |
|------|---------|
| **Nome do Produto** | Bilhar Arena |
| **Versão Atual** | 1.0.0 |
| **Data de Lançamento** | Julho 2026 |
| **Tipo** | Plataforma Web (SPA + API REST) |
| **Stack Principal** | Java 21, Spring Boot 3.2, React 18, PostgreSQL 16 |
| **Licença** | MIT |
| **Autores** | Nicolas de Souza Oliveira, Guilherme |
| **Instituição** | FATEC Jales |
| **Repositório** | github.com/seu-usuario/bilhar-arena |

---

<div align="center">

---

**Bilhar Arena — Transformando a sinuca brasileira com tecnologia**

*"Do bar de sinuca para o mundo — digitalizando a tradição"*

---

© 2026 — Nicolas de Souza Oliveira & Guilherme — FATEC Jales

</div>
