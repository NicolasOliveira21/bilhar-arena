# Guia Completo — Bilhar Arena

**Plataforma brasileira de gestão de sinuca e bilhar**
Stack: Java 21 + Spring Boot 3.2 + React/TypeScript + Vite + PostgreSQL + Docker
Projeto: `/home/nicol/ProjetoB/bilhar-arena/`

---

## Sumário

1. [Estrutura do Projeto](#1-estrutura-do-projeto)
2. [Requisitos](#2-requisitos)
3. [Modo 1 — Rodar Local (sem Docker)](#3-modo-1--rodar-local-sem-docker)
4. [Modo 2 — Rodar com Docker (PostgreSQL)](#4-modo-2--rodar-com-docker-postgresql)
5. [Como Usar — Passo a Passo](#5-como-usar--passo-a-passo)
6. [Solução de Problemas](#6-solução-de-problemas)
7. [Referência Rápida de Comandos](#7-referência-rápida-de-comandos)

---

## 1) Estrutura do Projeto

```
bilhar-arena/
├── docker-compose.yml         # Orquestração dos 3 serviços
├── .env                       # Variáveis de ambiente
├── sql/init.sql               # Script de inicialização do PostgreSQL
├── SECURITY.md                # Políticas de segurança
├── backend/
│   ├── Dockerfile             # Build multi-stage (maven → jre)
│   ├── pom.xml                # Dependências Maven
│   └── src/main/              # Código Java (controllers, services, models)
└── frontend/
    ├── Dockerfile             # Build multi-stage (node → nginx)
    ├── package.json           # Dependências Node
    ├── vite.config.ts         # Config Vite + proxy
    ├── nginx.conf             # Config nginx produção
    └── src/                   # Código React/TypeScript
```

### Portas

| Serviço | Local (dev) | Docker |
|---------|------------|--------|
| Frontend (React/Vite) | 5173 | 3000 |
| Backend (Spring Boot) | 8082 | 8080 |
| PostgreSQL | 5433 (host) | 5432 (container) |

---

## 2) Requisitos

### Para rodar LOCAL (sem Docker):
- Java 21 (JDK) — obrigatório, não funciona com Java 25
- Maven 3.8+
- Node.js 18+
- npm 9+

### Para rodar com Docker:
- Docker Engine + Docker Compose
- Pelo menos 2 GB de RAM livre
- **Não precisa de Java, Maven ou Node instalados**

### Verificação

```bash
java --version          # Deve mostrar "21"
mvn --version           # Deve mostrar Apache Maven 3.x
node --version          # Deve mostrar v18 ou v20
docker --version        # Se for usar Docker
docker compose version  # Se for usar Docker
```

---

## 3) Modo 1 — Rodar Local (sem Docker)

### Passo 1: Iniciar o Backend

```bash
cd ~/ProjetoB/bilhar-arena/backend
mvn clean package -q -DskipTests
java -jar target/bilhar-arena-1.0.0.jar
# API em http://localhost:8082
```

### Passo 2: Iniciar o Frontend

```bash
cd ~/ProjetoB/bilhar-arena/frontend
npm install   # Só na primeira vez
npm run dev
# App em http://localhost:5173
```

### Console H2 (dev)
```
URL: http://localhost:8082/h2-console
JDBC URL: jdbc:h2:file:./data/bilhararena
Usuário: sa / Senha: (vazia)
```

---

## 4) Modo 2 — Rodar com Docker (PostgreSQL)

### Passo a Passo

```bash
# 1. Navegar até a pasta
cd ~/ProjetoB/bilhar-arena

# 2. (Opcional) Limpar dados antigos
docker compose down -v

# 3. Construir e subir
docker compose up --build -d

# 4. Acompanhar logs
docker compose logs -f
# Aguarde até ver "Started BilharArenaApplication"
# Pressione Ctrl+C para sair dos logs

# 5. Verificar saúde
docker compose ps
# Todos devem mostrar "healthy"

# 6. Abrir navegador
# http://localhost:3000
```

### Credenciais do Banco

| Item | Valor Padrão |
|------|-------------|
| Database | bilhararena |
| Usuário | bilharadmin |
| Senha | Bilhar@2607 |
| Porta Host | 5433 |

### Parar, Reiniciar e Limpar

```bash
# Parar (preserva dados)
docker compose down

# Parar e perder dados
docker compose down -v

# Reiniciar
docker compose restart

# Ver logs de um serviço
docker compose logs -f backend

# Status
docker compose ps
```

---

## 5) Como Usar — Passo a Passo

### 5.1 — Primeiro Acesso

1. Abra http://localhost:3000 (Docker) ou http://localhost:5173 (dev)
2. Clique em **Registrar** para criar uma conta
3. Faça login com email e senha

### 5.2 — Cadastrar Jogadores

1. No menu, clique em **Jogadores**
2. Clique em **Novo Jogador**
3. Preencha nickname, cidade e estado
4. Ou use **Quick Add** para cadastro rápido em torneios

### 5.3 — Criar uma Partida

1. Clique em **Nova Partida**
2. Selecione os dois jogadores
3. Escolha o modo:
   - **COMPLETO:** Registre cada bola, falta e evento
   - **RÁPIDO:** Apenas o placar final
4. Selecione a modalidade (Par/Ímpar, 3 Bolas, Tampinhas)
5. Inicie a partida

### 5.4 — Registrar Eventos (Modo Completo)

Durante a partida:
- **Bola Encaçapada:** Clique no número da bola
- **Falta:** Clique em "Falta"
- **Penalidade:** Direta (+2) ou Indireta (+1)
- **Prego:** Clique em "Prego"
- **Finalizar:** Clique em "Finalizar Partida"

### 5.5 — Torneios

1. Clique em **Torneios** → **Novo Torneio**
2. Defina nome, descrição e número de jogadores
3. Inscreva jogadores (registrados ou temporários)
4. Clique em **Sorteio Rápido** para embaralhar
5. Clique em **Gerar Bracket**
6. Para cada partida:
   - Clique na partida no bracket
   - **▶ Iniciar Partida**
   - Defina o vencedor com **🏆** ou **🚫 W.O.**
7. Para encerrar: **Finalizar Torneio**

### 5.6 — TV Experience

1. Abra http://localhost:3000/tv.html
2. A TV detecta automaticamente o torneio ativo
3. Ou use `?tournamentId=ID` para um torneio específico
4. As 8 telas rotacionam automaticamente a cada 10s
5. Finalize o torneio para ver o **Modo Campeão**

### 5.7 — Patrocinadores

1. Acesse http://localhost:3000/sponsors
2. Clique em **Novo Patrocinador**
3. Preencha nome, logo (imagem), site
4. Defina a ordem de exibição
5. Aparecem automaticamente na TV

---

## 6) Solução de Problemas

| Problema | Causa | Solução |
|----------|-------|---------|
| Backend não inicia | Porta 8082 ocupada | `fuser -k 8082/tcp` |
| "Java version 25" | Java muito novo | Instalar JDK 21 |
| Tabelas não encontradas (Docker) | init.sql não rodou | `docker compose down -v` e subir de novo |
| Frontend tela branca | Backend não está rodando | Verificar `curl localhost:8082/api/players` |
| CORS na API | Acesso direto sem proxy | Usar o proxy do Vite ou nginx |
| Docker "port already in use" | Porta ocupada | Mudar porta no `.env` |
| TV mostra "Nenhum torneio ativo" | Nenhum torneio em IN_PROGRESS | Criar e iniciar torneio |
| "JWT_SECRET" vazio | Variável sem fallback | Usar `${JWT_SECRET:-valor_padrao}` |
| Build Docker usa cache | Código alterado não entra | `docker compose build --no-cache` |
| JSON.parse quebra na TV | TV Chrome 25 muito antigo | Usar JSON-P (tv.html já faz isso) |

---

## 7) Referência Rápida de Comandos

### Docker
```bash
# Subir tudo
docker compose up --build -d

# Subir sem rebuild
docker compose up -d

# Parar
docker compose down

# Parar e apagar dados
docker compose down -v

# Logs
docker compose logs -f backend

# Rebuild de um serviço
docker compose build --no-cache frontend
docker compose up -d frontend

# Status
docker compose ps
```

### Backend Local
```bash
# Compilar e rodar
cd backend && mvn clean package -q -DskipTests && java -jar target/bilhar-arena-1.0.0.jar

# Só compilar
mvn clean package -q -DskipTests
```

### Frontend Local
```bash
# Instalar dependências
npm install

# Rodar dev
npm run dev

# Build produção
npm run build
```

### Banco
```bash
# Acessar PostgreSQL via Docker
docker exec -it bilhararena-db psql -U bilharadmin -d bilhararena

# Resetar banco H2 (local)
cd backend && rm -rf data/
```

---

*Documento gerado em Julho de 2026 para o Bilhar Arena v1.0.0*
