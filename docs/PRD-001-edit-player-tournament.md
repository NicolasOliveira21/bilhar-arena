# PRD-001 v3 — Edição de Jogador e Torneio + Modo RÁPIDO + ConfirmModal

**Autor:** Zoro (Product Owner)
**Status:** Em andamento — sprint de bugfix
**Data:** 2026-06-02 (v3 — re-diagnóstico com builds verificados)

---

## Diagnóstico (v3 — 02/06, builds verificados)

| Verificação | Resultado |
|-------------|-----------|
| `tsc --noEmit` | ✅ Zero erros |
| `vite build` | ✅ 121 modules, 47s |
| `mvn clean package` | ✅ BUILD SUCCESS (3m20s) |

| Feature | Backend | `api.ts` | UI | Status |
|---------|:------:|:------:|:--:|--------|
| **Editar Jogador** | ✅ | ✅ `playersAPI.update()` L52-53 | ✅ `EditPlayerModal.tsx` | **Pronto** |
| **Editar Torneio** | ✅ | ✅ `tournamentsAPI.update()` L100-108 | ✅ `EditTournamentModal.tsx` | **Pronto** |
| **Modo RÁPIDO** | ✅ | ✅ | ✅ `NewMatch.tsx` + `LiveMatch.tsx` | **Pronto** (não testado) |
| **ConfirmModal (componente)** | — | — | ✅ `ConfirmModal.tsx` L1-194 | **Pronto** |
| **Excluir Jogador (ConfirmModal)** | ✅ | ✅ | ❌ `window.confirm` em `Players.tsx:63` | **PENDENTE** |
| **Excluir Torneio (ConfirmModal)** | ✅ | ✅ | ❌ `window.confirm` em `Tournaments.tsx:64` | **PENDENTE** |

**Builds 100% verdes.** O gap é mínimo: 2 migrações de `window.confirm` → `ConfirmModal`. O componente `ConfirmModal` já tem tudo: portal, ESC, clique-fora, `variant="danger"`, `loading`, acessibilidade (`role="alertdialog"`).

---

## Escopo — Sprint atual (P0)

### T1. Migrar `window.confirm` → `ConfirmModal` em `Players.tsx`

**Arquivo:** `frontend/src/pages/Players.tsx` L62-70

**O que fazer:**
- Adicionar estado: `const [deleteTarget, setDeleteTarget] = useState<{id: string, nickname: string} | null>(null)`
- Substituir `handleDelete` atual por: `setDeleteTarget({id, nickname})`
- Renderizar `<ConfirmModal open={!!deleteTarget} variant="danger" title="Excluir Jogador" message={...} onConfirm={...} onCancel={...} />`

**C.A.:**
- [ ] Modal `ConfirmModal` com variante `danger` ao clicar ✕ no card
- [ ] Texto: `Excluir "${nickname}"? Esta ação não pode ser desfeita.`
- [ ] ESC / clique-fora fecha sem deletar
- [ ] Botão "Excluir" confirma → DELETE → lista recarregada
- [ ] Botão "Cancelar" fecha sem deletar
- [ ] `loading` no botão de confirmação durante a requisição

### T2. Migrar `window.confirm` → `ConfirmModal` em `Tournaments.tsx`

**Arquivo:** `frontend/src/pages/Tournaments.tsx` L63-71

**Mesmo padrão do T1**, adaptado para torneios.

**C.A.:**
- [ ] Modal `ConfirmModal` com variante `danger` ao clicar ✕ no card
- [ ] Texto: `Excluir "${name}"? Esta ação não pode ser desfeita.`
- [ ] ESC / clique-fora fecha sem deletar
- [ ] Botão "Excluir" confirma → DELETE → lista recarregada
- [ ] `loading` no botão de confirmação durante a requisição

### T3. Testar Modo RÁPIDO (smoke test)

**C.A.:**
- [ ] Navegar para Nova Partida → selecionar Modo RÁPIDO
- [ ] Inputs de placar (0-99) visíveis e funcionais
- [ ] Criar partida rápida → redireciona para `/matches/:id`
- [ ] Tela de partida mostra modo "Rápido"
- [ ] Botão "Finalizar Partida" visível
- [ ] Finalizar → placar salvo, narração do Ares gerada
- [ ] Zero erros no console

---

## Já implementado (não mexer)

| Componente | Arquivo | Status |
|-----------|---------|--------|
| `EditPlayerModal` | `components/EditPlayerModal.tsx` | ✅ Funcional |
| `EditTournamentModal` | `components/EditTournamentModal.tsx` | ✅ Funcional |
| `PlayerEdit` (página) | `pages/PlayerEdit.tsx` | ✅ Rota `/players/:id/edit` |
| `TournamentEdit` (página) | `pages/TournamentEdit.tsx` | ✅ Rota `/tournaments/:id/edit` |
| `PlayerProfile` (botão editar) | `pages/PlayerProfile.tsx` | ✅ Funcional |
| `TournamentDetail` (botão editar) | `pages/TournamentDetail.tsx` | ✅ Funcional |
| `Players.tsx` (ícone ✏️) | `pages/Players.tsx` | ✅ Funcional |
| `Tournaments.tsx` (ícone ✏️) | `pages/Tournaments.tsx` | ✅ Funcional |
| `ConfirmModal` | `components/ConfirmModal.tsx` | ✅ Pronto para uso |
| `NewMatch.tsx` (Modo RÁPIDO) | `pages/NewMatch.tsx` | ✅ Implementado |
| `LiveMatch.tsx` (Modo RÁPIDO) | `pages/LiveMatch.tsx` | ✅ Implementado |

---

## Fora do escopo (P2)

- Alterar tipo de torneio após criação
- Upload de avatar
- Breadcrumb dinâmico
- Edição inline (já existe modal + página)

---

## Decisões documentadas

**1. Builds verificados (v3)**
**Decidi:** re-rodar `tsc --noEmit`, `vite build`, `mvn clean package` antes de reabrir sprint. Justificativa: PRD v2 tinha diagnóstico de 2 semanas atrás. Builds todos verdes — zero regressão. Alternativas descartadas: confiar no diagnóstico anterior sem verificar.

**2. Escopo reduzido (v3)**
**Decidi:** sprint focada apenas em T1+T2+T3. Justificativa: edição de jogador/torneio já funciona (80-90% pronto), builds verdes. Não faz sentido reabrir features que já passam. Alternativas descartadas: reescrever EditPlayerModal/EditTournamentModal — já estão funcionais.

---

## Notas de Rodapé

### `city: ""` no Player Update
`PlayerService.update` trata `city`/`state` com `!= null`: `""` seta string vazia, omitir mantém. Frontend envia sempre (campo controlado).

### Autenticação
Endpoints de edição/exclusão são públicos (`permitAll()`). JWT opcional.

### Erro HTTP
Formato: `400 {"error": "mensagem em pt-BR"}`

---

## Validação cruzada

- **Leon** `<@U0B8J4WU1JL>`: ✅ `mvn clean package` BUILD SUCCESS. Backend sem ação necessária.
- **Luffy** `<@U0B78F958DV>`: Aguardando T1, T2, T3 (frontend).
- **Sanji**: Aguardando handoff para abrir sprint com 3 tickets.
