<div align="center">

# 🎱 Bilhar Arena

### Plataforma Brasileira de Gestão de Sinuca e Bilhar

![Java](https://img.shields.io/badge/Java-21-%23ED8B00?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2-%236DB33F?logo=springboot)
![React](https://img.shields.io/badge/React-18-%2361DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-%233178C6?logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-%234169E1?logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Compose-%232496ED?logo=docker)

**Transformando a gestão de sinuca brasileira com tecnologia moderna**

---

[👀 Demonstração](#-stack-tecnológico) •
[📋 Funcionalidades](#-funcionalidades) •
[🚀 Começar](#-começar) •
[🏗️ Arquitetura](#️-arquitetura) •
[📖 Documentação](./docs)

---

</div>

## 📌 Sobre o Bilhar Arena

O **Bilhar Arena** é uma plataforma web completa para gerenciamento profissional de **sinuca e bilhar brasileiro**. Nasceu da necessidade real de digitalizar a gestão de partidas em um bar de sinuca na cidade de **Jales-SP**, combinando tradição (regras locais como Par/Ímpar) com tecnologia moderna.

### O que resolve?

- ✅ **Fim do papel e caneta** — cadastro digital de jogadores, partidas e torneios
- ✅ **Ranking automático** — sistema ELO que ranqueia jogadores sem calculadora
- ✅ **Torneios organizados** — chaves eliminatórias com geração automática
- ✅ **Transmissão para TV** — exibição em tempo real em telas grandes
- ✅ **Narração inteligente** — sistema Ares narra eventos automaticamente
- ✅ **Patrocinadores** — espaço para marcas com exposição na TV

## 🎯 Público-alvo

- **Donos de bares e sinuqueiros** que querem profissionalizar seus campeonatos
- **Ligas amadoras** que precisam de ranking e estatísticas
- **Jogadores** que querem acompanhar seu desempenho
- **Torcedores** que assistem aos torneios ao vivo

## 🧰 Stack Tecnológico

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| **Backend** | Java + Spring Boot | 21 / 3.2.0 |
| **Frontend** | React + TypeScript + Vite | 18 / 5.5 / 5.4 |
| **Estilos** | Tailwind CSS | 3.4 |
| **Banco (dev)** | H2 (file-based) | — |
| **Banco (prod)** | PostgreSQL | 16 Alpine |
| **Auth** | JWT (jjwt) + BCrypt | 0.12.x |
| **Infra** | Docker Compose | — |

## ✨ Funcionalidades

### Gestão de Jogadores
- Cadastro completo com nickname, cidade e estado
- Perfil com foto e estatísticas detalhadas
- Criação rápida (quick-add) para jogadores não registrados

### Partidas

| Modo | Descrição |
|------|-----------|
| **Modo COMPLETO** | Registro de cada jogada: bolas, faltas, penalidades, pregos, turnos |
| **Modo RÁPIDO** | Apenas placar final (ideal para torneios) |

### Modalidades de Jogo

| Modalidade | Descrição |
|-----------|-----------|
| **Par/Ímpar Jales-SP** | Regra tradicional da cidade: Pares vs Ímpares, bola 1 finaliza |
| **3 Bolas** | 3 bolas livres, ganha quem derruba a última |
| **Tampinhas Secretas** | Até 5 jogadores, 3 números secretos cada |

### Torneios (Bracket)
- Chaves eliminatórias com suporte a BYE
- Geração automática com seed aleatório (Fisher-Yates)
- Avanço automático de vencedores
- Suporte a jogadores temporários
- Modo Campeão na TV

### Sistema ELO
- Pontuação base: 1000
- Vitória: +16 pontos
- Derrota: -16 pontos
- Rankings: Geral, Regional, Mensal

### TV Experience
- 8 telas em rotação automática (10s cada)
- Partida atual, próximo confronto, bracket, ranking, patrocinadores
- Modo Campeão com animação de confete
- Funciona em TVs antigas (Chrome 25+ via JSON-P)
- QR Code para acompanhamento no celular

### Patrocinadores
- CRUD completo com upload de logo (base64, max 2MB)
- Exibição em grade na TV
- Ordenação e ativação/desativação

### Narração Ares
- Narração automática em PT-BR com personalidade
- 5 variações de frases para cada tipo de evento
- Narração sequencial por ação do usuário (nunca bulk)
- Voz calma: rate=0.82, pitch=0.90

### Segurança
- BCrypt para senhas
- JWT com expiração de 30 min + Refresh Token com rotação (7 dias)
- Rate Limiting no login (5 tentativas, bloqueio 15 min)
- Secrets em variáveis de ambiente

## 🏗️ Arquitetura

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend   │────▶│   Backend    │────▶│  PostgreSQL  │
│  React + Vite│     │ Spring Boot  │     │  / H2 (dev)  │
│  :5173/:3000 │◀────│  :8082/:8080 │◀────│  :5432/:5433 │
└──────────────┘     └──────────────┘     └──────────────┘
       │                    │
       ▼                    ▼
  TV.html (ES5)      Nginx Proxy
  Smart TVs 2010     /api/ → backend
```

## 🚀 Como Começar

### Docker (Recomendado — Tudo em um comando)

```bash
git clone https://github.com/seu-usuario/bilhar-arena.git
cd bilhar-arena
docker compose up --build -d
# Acesse: http://localhost:3000
```

### Desenvolvimento Local

**Terminal 1 — Backend:**
```bash
cd backend
mvn clean package -q -DskipTests
java -jar target/bilhar-arena-1.0.0.jar
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
# Acesse: http://localhost:5173
```

### Acessos

| Serviço | URL |
|---------|-----|
| Painel Admin (Docker) | http://localhost:3000 |
| TV (Docker) | http://localhost:3000/tv.html |
| Patrocinadores | http://localhost:3000/sponsors |
| API Direta | http://localhost:8082 |

## 📚 Documentação

| Documento | Descrição |
|-----------|-----------|
| [Apresentação do Produto](./APRESENTACAO_PRODUTO.md) | Documento comercial completo |
| [Guia Completo](./GUIA_COMPLETO.md) | Manual de uso detalhado |
| [Arquitetura](./ARQUITETURA.md) | Modelo de dados, endpoints, fluxos |
| [API](./API.md) | Documentação dos endpoints REST |
| [Deploy](./DEPLOY.md) | Guia de implantação Docker e local |
| [TV Experience](./TV_EXPERIENCE.md) | Guia do módulo de transmissão |
| [Segurança](./SECURITY.md) | Políticas e práticas de segurança |
| [Contribuição](./CONTRIBUTING.md) | Guia para contribuidores |
| [Changelog](./CHANGELOG.md) | Histórico de versões |
| [Roadmap](./ROADMAP.md) | Próximos passos do produto |

## 🛠️ Stack em Detalhes

### Backend
- **Spring Boot 3.2** + Spring Data JPA + Spring Security
- **12 entidades JPA** (User, Player, Match, Tournament, etc.)
- **8 controllers REST** com validação e tratamento de erros
- **6 services** com regras de negócio
- **6 DTOs** para request/response

### Frontend
- **13 páginas** React com TypeScript
- **7 componentes** reutilizáveis
- **Axios** com interceptador JWT + refresh automático
- **Tailwind CSS** com tema Cyberpunk Neon customizado

### Design — Cyberpunk Neon

```css
--bg: #0a0a0f    --neon: #00ff95     --gold: #ffd700
--surface: #0f0f1a --neon2: #00d4ff  --text: #e8e8f0
--card: #13131f   --neon3: #bf00ff   --muted: #5a5a7a
--border: #1e1e35 --neon4: #ff6b35   --danger: #ff3860
```

Efeitos: Glassmorphism, Neon Glow, Scanline Overlay, animações pulse/glow/flicker.

## 👨‍💻 Autores

- **Nicolas de Souza Oliveira** — Desenvolvimento Full Stack
- **Guilherme** — Co-desenvolvedor

**FATEC Jales — 2026**

## 📄 Licença

Este projeto está sob licença **MIT**. Consulte o arquivo [LICENSE](./LICENSE) para mais detalhes.

---

<div align="center">
  <p>Feito com ❤️ em Jales-SP</p>
  <p>🇧🇷 Orgulhosamente brasileiro</p>
</div>
