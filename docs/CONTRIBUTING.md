# Guia de Contribuição — Bilhar Arena

Obrigado por considerar contribuir com o Bilhar Arena! Este guia estabelece os padrões e práticas para contribuir com o projeto.

---

## Código de Conduta

Ao participar deste projeto, você se compromete a manter um ambiente respeitoso e colaborativo. Não são tolerados:
- Comentários ofensivos ou discriminatórios
- Assédio de qualquer forma
- Publicação de informações privadas sem permissão

---

## Como Contribuir

### Reportando Bugs

1. Verifique se o bug já não foi reportado nas [Issues](https://github.com/seu-usuario/bilhar-arena/issues)
2. Abra uma nova issue com o template de bug
3. Inclua:
   - Descrição clara do problema
   - Passos para reproduzir
   - Comportamento esperado vs. observado
   - Logs e screenshots (se aplicável)
   - Ambiente (Docker, local, navegador)

### Solicitando Funcionalidades

1. Verifique o [Roadmap](./ROADMAP.md) para ver se já está planejado
2. Abra uma issue com o template de feature request
3. Descreva:
   - O problema que a funcionalidade resolve
   - Como você imagina a solução
   - Alternativas consideradas

### Pull Requests

1. **Fork** o repositório
2. Crie uma **branch** descritiva:
   - `feat/nome-da-feature` para novas funcionalidades
   - `fix/nome-do-bug` para correções
   - `docs/o-que-foi-alterado` para documentação
3. Faça **commits pequenos e descritivos**
4. Mantenha o código no **padrão do projeto**
5. Atualize a **documentação** se necessário
6. Abra o PR contra a branch `main`

---

## Padrões de Código

### Backend (Java / Spring Boot)

- **Linguagem:** Java 21
- **Pacotes:** `br.com.bilhararena.*`
- **Controllers:** `@RestController` + `@RequestMapping("/api/...")`
- **Services:** `@Service` + `@Transactional` para métodos que acessam lazy loading
- **DTOs:** Classes separadas para request/response
- **Nomenclatura JPA:** Métodos em repositórios usam `_` para navegar relacionamentos (`findByPlayer_Id()`)
- **Entity -> Response:** NUNCA retornar entidades JPA diretamente do controller. Usar `Map<String, Object>` ou DTO

### Frontend (React / TypeScript)

- **Linguagem:** TypeScript (strict mode)
- **Componentes:** `src/pages/` para páginas, `src/components/` para componentes reutilizáveis
- **API calls:** Agrupadas por módulo em `src/services/`
- **Rotas:** Definidas em `App.tsx` com React Router v6
- **Estilos:** Tailwind CSS com classes utilitárias
- **Auth interceptor:** Token JWT anexado automaticamente via Axios interceptor

### Commits

Usar [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: adiciona suporte a múltiplas mesas
fix: corrige erro de turno ao registrar penalidade
docs: atualiza documentação da API
refactor: simplifica lógica de cálculo ELO
test: adiciona testes para MatchService
chore: atualiza dependências do Maven
```

### Testes

- Backend: JUnit 5 + Mockito (quando implementado)
- Frontend: Vitest + Testing Library (quando implementado)
- Rodar antes do PR: `mvn clean verify` (backend)

---

## Ambiente de Desenvolvimento

### Requisitos

- Java 21 (JDK)
- Maven 3.8+
- Node.js 18+
- Docker (opcional)

### Setup

```bash
# Clone
git clone https://github.com/seu-usuario/bilhar-arena.git
cd bilhar-arena

# Backend
cd backend
mvn clean package -q -DskipTests
java -jar target/bilhar-arena-1.0.0.jar

# Frontend (outro terminal)
cd frontend
npm install
npm run dev
```

### Docker

```bash
docker compose up --build -d
```

---

## Estrutura do Projeto

```
bilhar-arena/
├── backend/
│   ├── src/main/java/br/com/bilhararena/
│   │   ├── config/     → CorsConfig, JwtUtil, SecurityConfig
│   │   ├── controller/ → REST controllers
│   │   ├── model/      → JPA entities
│   │   ├── repository/ → Spring Data repos
│   │   ├── service/    → Regras de negócio
│   │   └── dto/        → Request/Response DTOs
│   └── src/main/resources/
│       ├── application.properties
│       └── application-postgres.properties
├── frontend/
│   └── src/
│       ├── pages/      → 14 páginas
│       ├── components/ → 7 componentes
│       ├── services/   → api.ts, authAPI, etc.
│       └── styles/     → globals.css (tema Cyberpunk Neon)
├── sql/init.sql
├── docker-compose.yml
└── docs/              → Documentação
```

---

## Revisão de Código

Todo PR passa por revisão de código. Critérios avaliados:

- [ ] O código segue os padrões do projeto?
- [ ] A funcionalidade está completa conforme descrita?
- [ ] Testes foram adicionados/atualizados?
- [ ] A documentação foi atualizada?
- [ ] Não há regressões (quebrar algo que funcionava)?
- [ ] O código é legível e bem estruturado?
- [ ] Tratamento de erros adequado?
- [ ] Segurança (validação de entrada, auth, rate limiting)?

---

## Ambientes

- **main:** Produção. Apenas commits aprovados via PR.
- **develop:** Desenvolvimento. Branch base para features.
- **feat/***: Funcionalidades em desenvolvimento.
- **fix/***: Correções de bugs.
- **docs/***: Alterações em documentação.

---

## Documentação

- Toda nova funcionalidade deve ter documentação
- Atualize a documentação da API se houver novos endpoints
- Mantenha o CHANGELOG atualizado
- Código deve ter comentários apenas quando a lógica não for autoexplicativa

---

## Dúvidas?

Abra uma [issue](https://github.com/seu-usuario/bilhar-arena/issues) ou entre em contato com os mantenedores.

---

*Este guia é um documento vivo — sugestões de melhoria são bem-vindas!*
