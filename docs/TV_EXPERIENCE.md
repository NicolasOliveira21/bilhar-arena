# TV Experience — Bilhar Arena

Módulo de transmissão de torneios para TVs, projetores e dispositivos móveis.

---

## Sobre

A TV Experience transforma o Bilhar Arena em uma plataforma de transmissão ao vivo. Basta abrir uma URL para exibir partida atual, chaveamento, ranking, patrocinadores e tela do campeão em tela cheia.

**Princípios:**
- Sem autenticação
- Read-only
- Sem formulários, botões ou menus
- Rotação automática de telas
- Funciona em TVs de 2010 (Chrome 25+)

---

## Como Acessar

### TV (Navegadores Modernos)
```
http://localhost:3000/tv
http://localhost:3000/tv?tournamentId=ID_DO_TORNEIO
```

### TV (Smart TVs Antigas — Chrome 25+)
```
http://localhost:3000/tv.html
http://localhost:3000/tv.html?tournamentId=ID_DO_TORNEIO
```

### Página Pública do Torneio
```
http://localhost:3000/tournament/ID_DO_TORNEIO/public
```

### Em Dispositivo Móvel (mesma rede)
```
http://192.168.x.x:3000/tv.html
```

---

## Telas (8 em Rotação)

| # | Tela | Conteúdo | Tempo | Descrição |
|---|------|----------|-------|-----------|
| 0 | **Partida Atual** | Jogador1 VS Jogador2 | 10s | Placar em destaque, rodada do torneio |
| 1 | **Próxima Partida** | Próximo confronto | 10s | Animação pulsante chamando atenção |
| 2 | **Chaveamento Inicial** | Oitavas + Quartas | 10s | Bracket horizontal |
| 3 | **Fases Finais** | Semifinal + Final + Campeão | 10s | Bracket horizontal |
| 4 | **Rank #1** | 1º colocado (ouro) | 10s | Medalha dourada destacada |
| 5 | **Rank #2** | 2º colocado (prata) | 10s | Medalha prateada |
| 6 | **Rank #3** | 3º colocado (bronze) | 10s | Medalha bronzeada |
| 7 | **Patrocinadores** | Todos em grade | 10s | Grade estática com logos |

### Modo Campeão

Quando o torneio é finalizado (`status = FINISHED`), a TV entra automaticamente no **Modo Campeão**:
- Nome do campeão em destaque (fonte enorme)
- Animação de confete (50 partículas)
- Troféu estilizado
- Logos dos patrocinadores
- Duração: 30 segundos
- Após: volta à rotação normal

### Champion Mode (Torneio Finalizado)

Quando `tournament.status == 'FINISHED'`:
- Overlay do campeão persiste por 30s
- Confetti animado
- Troféu + nome + patrocinadores
- Após 30s → retorna à rotação normal

---

## Funcionamento Técnico

### API (Backend)

| Endpoint | Descrição |
|----------|-----------|
| `GET /api/public/tournaments/active` | Torneio ativo (auto-detect) |
| `GET /api/public/tv/{tournamentId}` | Dados completos da TV (JSON) |
| `GET /api/public/tv/{tournamentId}/jsonp?callback=fn` | JSON-P para TVs antigas |

### Dados Retornados

```json
{
  "tournamentName": "Campeonato de Julho",
  "tournamentStatus": "IN_PROGRESS",
  "currentMatch": {
    "player1": "Nico",
    "player2": "João",
    "score1": 3,
    "score2": 2,
    "round": "Final"
  },
  "nextMatch": { ... },
  "ranking": [
    { "nickname": "Nico", "points": 1016, "position": 1 }
  ],
  "bracket": { ... },
  "sponsors": [
    { "name": "Bar do Zé", "logo": "data:image/...", "website": "..." }
  ],
  "champion": "Nico"
}
```

### JSON-P (TVs Antigas)

Para TVs com Chrome 25 (V8 3.17), o `JSON.parse` quebra com payloads > 1KB.
Solução: JSON-P via `<script>` tag.

**Backend:**
```
GET /api/public/tv/{id}/jsonp?callback=fn
→ fn({ ... dados ... })
```

**Frontend (tv.html):**
```javascript
function jsonpCall(url, callback) {
  var script = document.createElement('script');
  window.jsonpCallback = function(data) {
    callback(data);
    document.body.removeChild(script);
  };
  script.src = url + '?callback=jsonpCallback';
  document.body.appendChild(script);
}
```

### Polling

- A cada **5 segundos**, a TV busca novos dados
- Atualiza automaticamente quando uma partida termina
- Quando o torneio finaliza, entra em Modo Campeão

---

## Arquitetura Frontend

### TV Moderna (React — `/tv`)

- Componentes em `frontend/src/components/tv/`:
  - `CurrentMatchWidget.tsx` — Partida atual com placar enorme
  - `NextMatchWidget.tsx` — Próxima partida pulsante
  - `BracketViewer.tsx` — Chaveamento horizontal adaptativo
  - `RankingWidget.tsx` — Top 5 com medalhas
  - `SponsorCarousel.tsx` — Carrossel com indicadores
  - `ChampionScreen.tsx` — Tela do campeão com confete
- Motor de rotação em `TVPage.tsx`
- Polling a cada 5s
- Fora do `<Layout>` principal (sem navbar/footer)

### TV Antiga (Standalone — `/tv.html`)

- HTML/CSS/JS puro (sem React, sem modules)
- JavaScript ES5 (var, function, sem arrow functions)
- JSON-P em vez de XHR + JSON.parse
- CSS com opacity em vez de display (para animação)
- QR Code via quickchart.io (API externa)
- Compatível com Chrome 25+, Samsung/Philco SMART-TV 2010

---

## Patrocinadores na TV

Os patrocinadores aparecem em:
1. **Tela de Patrocinadores** (grade estática com todos)
2. **Tela do Campeão** (se o torneio estiver finalizado)

**Cadastro:** http://localhost:3000/sponsors
**Formato do logo:** Data URL base64 (max 2MB)
**Na TV:** Logos truncados em 500 chars para não travar o navegador antigo

---

## Fluxo Completo (Passo a Passo)

1. Iniciar backend + frontend (Docker ou local)
2. Criar torneio e inscrever jogadores
3. Gerar bracket
4. Iniciar partidas
5. Abrir TV: `http://localhost:3000/tv.html`
6. Cadastrar patrocinadores (opcional)
7. Finalizar torneio → Modo Campeão

---

## Solução de Problemas

| Problema | Causa | Solução |
|----------|-------|---------|
| TV mostra "Nenhum torneio ativo" | Nenhum torneio em IN_PROGRESS | Criar e iniciar torneio no painel |
| TV não atualiza | Polling a cada 5s | Aguardar ou recarregar página |
| QR Code leva a página em branco | Celular não está na mesma rede | Usar IP local, não localhost |
| Tela branca na TV | Navegador muito antigo | Usar `/tv.html` em vez de `/tv` |
| Patrocinador não aparece | Desativado ou sem logo | Verificar "Ativo" no cadastro |

---

## Atalhos Rápidos

| Ação | URL |
|------|-----|
| TV (autodetect) | `/tv` |
| TV (específico) | `/tv?tournamentId=ID` |
| TV antiga (autodetect) | `/tv.html` |
| TV antiga (específico) | `/tv.html?tournamentId=ID` |
| Página pública | `/tournament/ID/public` |
| Patrocinadores | `/sponsors` |

---

*Documento gerado em Julho de 2026 — TV Experience v1.0*
