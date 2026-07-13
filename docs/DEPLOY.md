# Guia de Deploy — Bilhar Arena

Este documento cobre todas as formas de implantação do Bilhar Arena: local (desenvolvimento), Docker (produção) e preparação para apresentação.

---

## Sumário

1. [Deploy com Docker (Recomendado)](#1-deploy-com-docker-recomendado)
2. [Deploy Local (Desenvolvimento)](#2-deploy-local-desenvolvimento)
3. [Preparação para Apresentação](#3-preparação-para-apresentação)
4. [Docker Multi-Arquitetura](#4-docker-multi-arquitetura)
5. [Variáveis de Ambiente](#5-variáveis-de-ambiente)
6. [Troubleshooting de Deploy](#6-troubleshooting-de-deploy)

---

## 1) Deploy com Docker (Recomendado)

### Pré-requisitos
- Docker Engine 24+
- Docker Compose v2+
- 2 GB de RAM livre

### Estrutura dos Serviços

| Serviço | Container | Imagem | Porta Host | Depende de |
|---------|-----------|--------|------------|------------|
| db | bilhararena-db | postgres:16-alpine | 5433 | — |
| backend | bilhararena-api | bilhar-arena-backend | 8082 | db (healthy) |
| frontend | bilhararena-web | bilhar-arena-frontend | 3000 | backend (healthy) |

### Fluxo de Inicialização

```
1. db: PostgreSQL 16 + init.sql (cria tabelas + seeds)
2. backend: Spring Boot + JPA validate → API REST
3. frontend: nginx → serve SPA + proxy /api/ para backend
```

### Comandos

```bash
# Primeira vez (build + start)
docker compose up --build -d

# Subir sem rebuild
docker compose up -d

# Ver logs
docker compose logs -f

# Verificar saúde
docker compose ps

# Parar (preserva dados)
docker compose down

# Parar e apagar dados do banco
docker compose down -v

# Reconstruir serviço específico
docker compose build --no-cache backend
docker compose up -d backend
```

### Health Checks

- **db:** `pg_isready -U bilharadmin -d bilhararena` (intervalo: 5s, start: 10s)
- **backend:** `wget -qO- http://localhost:8080/actuator/health` (intervalo: 15s, start: 40s)

### Limites de Memória

- **backend:** 512M (JVM: `-Xms128m -Xmx384m -XX:+UseG1GC -XX:MaxMetaspaceSize=128m`)

---

## 2) Deploy Local (Desenvolvimento)

### Backend (Spring Boot + H2)

```bash
# Compilar
cd bilhar-arena/backend
mvn clean package -q -DskipTests

# Executar
java -jar target/bilhar-arena-1.0.0.jar
# API em http://localhost:8082
# Console H2: http://localhost:8082/h2-console
```

### Frontend (Vite Dev Server)

```bash
cd bilhar-arena/frontend
npm install   # Primeira vez
npm run dev   # Dev server em http://localhost:5173
npm run build # Build produção → frontend/dist/
```

---

## 3) Preparação para Apresentação

### Método 1: Imagens Docker Exportadas (Recomendado)

**Em casa (com internet):**

```bash
# 1. Construir imagens
cd bilhar-arena
docker compose build

# 2. Salvar em arquivo .tar
docker save bilhar-arena-backend bilhar-arena-frontend postgres:16-alpine   -o bilhar-arena-imagens.tar

# 3. Copiar para pendrive
cp bilhar-arena-imagens.tar /mnt/d/PENDRIVE/
cp -r ~/ProjetoB/bilhar-arena /mnt/d/PENDRIVE/bilhar-arena
```

**Na máquina do professor:**

```bash
# 1. Carregar imagens
docker load -i /media/PENDRIVE/bilhar-arena-imagens.tar

# 2. Copiar projeto
cp -r /media/PENDRIVE/bilhar-arena ~/

# 3. Subir
cd ~/bilhar-arena
docker compose up -d

# 4. Abrir http://localhost:3000
```

### Método 2: Código Pré-Compilado (Sem Docker)

```bash
# Preparar em casa:
cd bilhar-arena/backend
mvn dependency:go-offline   # Baixa todas as dependências
mvn clean package -q -DskipTests  # Gera .jar

cd bilhar-arena/frontend
npm install  # Baixa dependências Node
npm run build  # Compila o frontend

# Copiar pasta inteira para pendrive
# Na faculdade, só precisa de Java 21 + Node 18
```

### Método 3: Docker Hub

```bash
# Upload
docker tag bilhar-arena-backend seuusuario/bilhar-arena-backend
docker tag bilhar-arena-frontend seuusuario/bilhar-arena-frontend
docker push seuusuario/bilhar-arena-backend
docker push seuusuario/bilhar-arena-frontend

# Download na máquina alvo
docker pull seuusuario/bilhar-arena-backend
docker pull seuusuario/bilhar-arena-frontend
docker compose up -d
```

---

## 4) Docker Multi-Arquitetura

Para compatibilidade com Apple Silicon (M1/M2/M3), adicione no `docker-compose.yml`:

```yaml
services:
  db:
    platform: linux/amd64
  backend:
    platform: linux/amd64
  frontend:
    platform: linux/amd64
```

---

## 5) Variáveis de Ambiente

Criar arquivo `.env` na raiz do projeto (opcional — valores padrão já funcionam):

```bash
# PostgreSQL
POSTGRES_DB=bilhararena
POSTGRES_USER=bilharadmin
POSTGRES_PASSWORD=Bilhar@2607

# Portas
DB_PORT=5433
API_PORT=8082
WEB_PORT=3000

# Segurança (opcional)
JWT_SECRET=sua-chave-secreta-aqui
JWT_EXPIRATION_MS=1800000
JWT_REFRESH_EXPIRATION_MS=604800000
```

---

## 6) Troubleshooting de Deploy

| Problema | Causa | Solução |
|----------|-------|---------|
| Container reinicia em loop | Porta ocupada ou JWT_SECRET vazio | Verificar logs, adicionar fallback `:-valor` |
| db não fica healthy | init.sql falhou | `docker compose down -v` e subir de novo |
| backend não fica healthy | db não está pronto, tabelas faltando | Aumentar `start_period` ou verificar `ddl-auto` |
| frontend mostra erro 404 na API | nginx proxy mal configurado | Verificar `nginx.conf` e `backend:8080` |
| Build demora >10 min | Primeira vez baixando dependências | Normal; nas próximas é rápido |
| "no space left on device" | Imagens ocupam muito espaço | `docker system prune -f` |
| "port already in use" | Conflito de porta | Mudar porta no `.env` |
| WSL2 no Windows não conecta | Docker Desktop sem integração WSL | Settings > WSL Integration > ativar |

---

*Documento gerado em Julho de 2026 — Bilhar Arena v1.0.0*
