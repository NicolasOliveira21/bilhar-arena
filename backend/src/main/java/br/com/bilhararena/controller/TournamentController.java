package br.com.bilhararena.controller;

import br.com.bilhararena.model.Tournament;
import br.com.bilhararena.model.TournamentPlayer;
import br.com.bilhararena.service.BracketService;
import br.com.bilhararena.service.TournamentService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/tournaments")
public class TournamentController {

    private final TournamentService tournamentService;
    private final BracketService bracketService;

    public TournamentController(TournamentService tournamentService,
                                BracketService bracketService) {
        this.tournamentService = tournamentService;
        this.bracketService = bracketService;
    }

    @GetMapping
    public ResponseEntity<List<Tournament>> findAll() {
        return ResponseEntity.ok(tournamentService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Tournament> findById(@PathVariable UUID id) {
        return tournamentService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Tournament tournament) {
        try {
            if (tournament.getName() == null || tournament.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Nome do torneio é obrigatório"));
            }
            Tournament saved = tournamentService.create(tournament);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable UUID id, @RequestBody Tournament tournament) {
        try {
            Tournament updated = tournamentService.update(id, tournament);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        tournamentService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{tournamentId}/register/{playerId}")
    public ResponseEntity<?> registerPlayer(
            @PathVariable UUID tournamentId,
            @PathVariable UUID playerId) {
        try {
            TournamentPlayer tp = tournamentService.registerPlayer(tournamentId, playerId);

            // Return a Map instead of the entity to avoid lazy loading issues
            Map<String, Object> response = new HashMap<>();
            response.put("id", tp.getId());
            response.put("tournamentId", tournamentId);
            response.put("playerId", playerId);
            response.put("seed", tp.getSeed());
            response.put("eliminated", tp.isEliminated());
            response.put("registeredAt", tp.getRegisteredAt());

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Jogador já está inscrito neste torneio"));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erro interno ao registrar jogador"));
        }
    }

    @PostMapping("/{tournamentId}/register-direct")
    public ResponseEntity<?> registerDirect(
            @PathVariable UUID tournamentId,
            @RequestBody Map<String, String> body) {
        try {
            String nickname = body.get("nickname");
            if (nickname == null || nickname.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Nome é obrigatório"));
            }
            TournamentPlayer tp = tournamentService.registerPlayerDirect(
                    tournamentId, nickname.trim(), body.getOrDefault("city", ""));

            Map<String, Object> response = new HashMap<>();
            response.put("id", tp.getId());
            response.put("tournamentId", tournamentId);
            response.put("nickname", tp.getTempNickname());
            response.put("seed", tp.getSeed());
            response.put("registeredAt", tp.getRegisteredAt());

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erro interno ao registrar jogador"));
        }
    }

    @GetMapping("/{tournamentId}/players")
    public ResponseEntity<List<Map<String, Object>>> getPlayers(@PathVariable UUID tournamentId) {
        return ResponseEntity.ok(tournamentService.getPlayers(tournamentId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> changeStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        try {
            Tournament.TournamentStatus status =
                    Tournament.TournamentStatus.valueOf(body.get("status").toUpperCase());
            Tournament updated = tournamentService.changeStatus(id, status);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Status inválido"));
        }
    }

    // ---- BRACKET ENDPOINTS ----

    @PostMapping("/{tournamentId}/bracket/generate")
    public ResponseEntity<?> generateBracket(
            @PathVariable UUID tournamentId,
            @RequestBody(required = false) Map<String, String> body) {
        try {
            String drawMode = body != null ? body.getOrDefault("drawMode", "random") : "random";
            Map<String, Object> bracket = bracketService.generateBracket(tournamentId, drawMode);
            return ResponseEntity.ok(bracket);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{tournamentId}/bracket")
    public ResponseEntity<?> getBracket(@PathVariable UUID tournamentId) {
        try {
            Map<String, Object> bracket = bracketService.getBracket(tournamentId);
            return ResponseEntity.ok(bracket);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{tournamentId}/matches/{matchId}/advance")
    public ResponseEntity<?> advanceWinner(
            @PathVariable UUID tournamentId,
            @PathVariable UUID matchId,
            @RequestBody Map<String, Object> body) {
        try {
            String winnerId = (String) body.get("winnerId");
            String winnerNickname = (String) body.get("winnerNickname");
            String scoreA = (String) body.getOrDefault("scoreA", "");
            String scoreB = (String) body.getOrDefault("scoreB", "");
            var result = bracketService.advanceWinner(matchId, winnerId, winnerNickname, scoreA, scoreB);
            Map<String, Object> resp = new HashMap<>();
            resp.put("id", result.getId());
            resp.put("winner", winnerNickname != null ? winnerNickname :
                    result.getWinner() != null ? result.getWinner().getNickname() : "Desconhecido");
            resp.put("finished", true);
            return ResponseEntity.ok(resp);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
