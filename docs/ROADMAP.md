# Roadmap — Bilhar Arena

Visão estratégica do produto e próximos passos.

---

## Legendas

| Símbolo | Significado |
|---------|-------------|
| ✅ | Concluído |
| 🚧 | Em andamento |
| 📋 | Planejado |
| 💡 | Ideia (não priorizado) |

---

## Fase 1 — MVP ✅ (Maio—Julho 2026)

### Gestão de Jogadores
- [x] Cadastro com nickname, cidade, estado
- [x] Perfil com estatísticas detalhadas
- [x] Criação rápida (quick-add) sem vínculo com usuário
- [x] Busca e listagem

### Partidas
- [x] Modo COMPLETO com eventos (bolas, faltas, penalidades, pregos)
- [x] Modo RÁPIDO (apenas placar final)
- [x] Controle de turno automático
- [x] Finalização e determinação de vencedor

### Modalidades
- [x] Par/Ímpar Jales-SP (regras locais)
- [x] 3 Bolas
- [x] Tampinhas Secretas

### Torneios
- [x] Criação com nome, descrição, limites
- [x] Inscrição de jogadores (registrados e temporários)
- [x] Geração de bracket com seed aleatório (Fisher-Yates)
- [x] Suporte a BYE
- [x] Avanço automático de vencedores
- [x] Finalização e detecção de campeão

### Ranking
- [x] Sistema ELO simplificado (K=32, base=1000)
- [x] Rankings: Geral, Regional, Mensal
- [x] Estatísticas: duração, bolas, faltas, pregos

### Autenticação e Segurança
- [x] JWT com expiração de 30 min
- [x] Refresh Token com rotação (7 dias)
- [x] BCrypt para senhas
- [x] Rate Limiting no login
- [x] Secrets em variáveis de ambiente

### TV Experience
- [x] 8 telas em rotação automática (10s cada)
- [x] Modo Campeão com confete animado
- [x] JSON-P para compatibilidade com TVs antigas
- [x] Página pública do torneio

### Patrocinadores
- [x] CRUD completo com upload de logo (base64)
- [x] Exibição em grade na TV

### Narração Ares
- [x] Narração automática PT-BR com personalidade
- [x] Variação de frases (5 por tipo de evento)
- [x] Narração sequencial por ação do usuário
- [x] Configuração de voz por jogador

### Design
- [x] Tema Cyberpunk Neon
- [x] Glassmorphism + Neon Glow + Scanline
- [x] Tipografia customizada (Orbitron, Rajdhani)

### Infraestrutura
- [x] Docker Compose (backend + frontend + PostgreSQL)
- [x] Docker multi-stage (build leve)
- [x] Health checks e restart automático
- [x] Nginx com proxy reverso e cache

### Documentação
- [x] README principal
- [x] Documentação da API
- [x] Guia de deploy
- [x] Guia de contribuição
- [x] SECURITY.md

---

## Fase 2 — Expansão 🚧 (Agosto—Outubro 2026)

### Tempo Real
- [📋] WebSockets (STOMP) para atualização instantânea na TV
- [📋] Notificações push para jogadores
- [📋] Indicador "Ao Vivo" na TV

### Múltiplas Mesas
- [📋] Suporte a múltiplas mesas simultâneas
- [📋] Partidas paralelas no mesmo torneio
- [📋] Visão geral de todas as mesas (dashboard operacional)

### Módulo Financeiro
- [📋] Entrada/saída de jogadores (taxa de inscrição)
- [📋] Premiação automática
- [📋] Extrato por torneio
- [📋] Relatório financeiro

### Aplicativo Mobile
- [📋] PWA (Progressive Web App) com suporte offline
- [📋] Instalação como app no celular
- [📋] Push notifications

### UX/Design
- [📋] Tema claro/escuro
- [📋] Modo daltônico acessível
- [📋] Tour interativo na primeira vez

### Qualidade
- [📋] Testes unitários no backend (JUnit + Mockito)
- [📋] Testes no frontend (Vitest + Testing Library)
- [📋] CI/CD no GitHub Actions (build + test + deploy)
- [📋] ESLint + Prettier configurados

---

## Fase 3 — Profissional 🚀 (Novembro 2026—Janeiro 2027)

### Integrações
- [📋] API pública para terceiros (com rate limiting e chave de API)
- [📋] Integração com Instagram e WhatsApp (compartilhar resultados)
- [📋] Webhooks para eventos (partida finalizada, novo torneio)

### Streaming
- [📋] Transmissão ao vivo integrada (YouTube, Twitch)
- [📋] Sobreposição de placar no streaming
- [📋] Comandos da stream integrados ao torneio

### Estatísticas Avançadas
- [📋] Gráficos de desempenho por jogador (Chart.js)
- [📋] Heat map de mesas
- [📋] Relatório semanal automático
- [📋] Exportação de dados (CSV, PDF)

### SaaS Multi-tenant
- [📋] Múltiplos estabelecimentos na mesma instância
- [📋] Isolamento de dados por tenant
- [📋] Planos de assinatura (Free, Pro, Enterprise)
- [📋] Painel administrativo multi-tenant

### Internacionalização
- [📋] Suporte a inglês e espanhol
- [📋] Regras de sinuca americana (8-ball, 9-ball)
- [📋] Regras de bilhar internacional

---

## Fase 4 — Visão de Longo Prazo 💡

### Inteligência Artificial
- [💡] Previsão de vencedor baseada em histórico
- [💡] Sugestão de táticas por modalidade
- [💡] Comentário automático com IA generativa
- [💡] Detecção automática de eventos por visão computacional

### Hardware
- [💡] Placar eletrônico integrado (IoT)
- [💡] Sensor de bolas encaçapadas
- [💡] Totem de autoatendimento para inscrição

### Comunidade
- [💡] Rede social de jogadores
- [💡] Desafios e apostas entre estabelecimentos
- [💡] Ranking nacional
- [💡] Campeonato brasileiro de sinuca online

### Marketplace
- [💡] Loja de temas e personalizações
- [💡] Integração com fabricantes de mesas
- [💡] Patrocínio automatizado (leilão de espaço na TV)

---

## Acompanhamento

O roadmap é atualizado a cada release. Sugestões e feedback são bem-vindos via [issues](https://github.com/seu-usuario/bilhar-arena/issues).

---

## Contribua

Veja o [Guia de Contribuição](./CONTRIBUTING.md) para saber como ajudar a construir o Bilhar Arena.

---

*Roadmap atualizado em Julho de 2026 — Versão 1.0.0*
