package br.com.bilhararena.controller;

import br.com.bilhararena.dto.MatchRequest;
import br.com.bilhararena.dto.MatchResponse;
import br.com.bilhararena.model.Match;
import br.com.bilhararena.model.MatchEvent;
import br.com.bilhararena.model.MatchEvent.EventType;
import br.com.bilhararena.model.MatchEvent.PenaltyType;
import br.com.bilhararena.model.Player;
import br.com.bilhararena.repository.MatchEventRepository;
import br.com.bilhararena.repository.MatchRepository;
import br.com.bilhararena.repository.PlayerRepository;
import br.com.bilhararena.service.AresService;
import br.com.bilhararena.service.MatchService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchService matchService;
    private final MatchEventRepository matchEventRepository;
    private final PlayerRepository playerRepository;
    private final AresService aresService;
    private final MatchRepository matchRepository;

    public MatchController(MatchService matchService,
                           MatchEventRepository matchEventRepository,
                           PlayerRepository playerRepository,
                           AresService aresService,
                           MatchRepository matchRepository) {
        this.matchService = matchService;
        this.matchEventRepository = matchEventRepository;
        this.playerRepository = playerRepository;
        this.aresService = aresService;
        this.matchRepository = matchRepository;
    }

    @GetMapping
    public ResponseEntity<List<MatchResponse>> findAll() {
        return ResponseEntity.ok(matchService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MatchResponse> findById(@PathVariable UUID id) {
        return matchService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/player/{playerId}")
    public ResponseEntity<List<MatchResponse>> findByPlayer(@PathVariable UUID playerId) {
        return ResponseEntity.ok(matchService.findByPlayer(playerId));
    }

    @GetMapping("/live")
    public ResponseEntity<List<MatchResponse>> findLive() {
        return matchRepository.findByFinishedFalseOrderByStartedAtDesc()
                .stream()
                .map(matchService::toResponse)
                .collect(java.util.stream.Collectors.collectingAndThen(
                        java.util.stream.Collectors.toList(), ResponseEntity::ok));
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody MatchRequest request) {
        try {
            MatchResponse response = matchService.createMatch(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{matchId}/events")
    public ResponseEntity<?> addEvent(
            @PathVariable UUID matchId,
            @RequestBody Map<String, Object> body) {

        try {
            String eventTypeStr = (String) body.get("eventType");
            UUID playerId = body.get("playerId") != null
                    ? UUID.fromString((String) body.get("playerId"))
                    : null;
            Integer ballNumber = (Integer) body.get("ballNumber");
            String penaltyTypeStr = (String) body.get("penaltyType");
            Integer penaltyValue = (Integer) body.get("penaltyValue");
            String description = (String) body.get("description");

            MatchEvent event = new MatchEvent();
            event.setMatch(matchRepository.findById(matchId)
                    .orElseThrow(() -> new IllegalArgumentException("Partida não encontrada")));
            event.setEventType(EventType.valueOf(eventTypeStr.toUpperCase()));
            event.setPlayer(playerId != null
                    ? playerRepository.findById(playerId).orElse(null)
                    : null);
            event.setBallNumber(ballNumber);
            if (penaltyTypeStr != null) {
                event.setPenaltyType(PenaltyType.valueOf(penaltyTypeStr.toUpperCase()));
            }
            event.setPenaltyValue(penaltyValue);
            event.setDescription(description);

            event = matchEventRepository.save(event);

            Map<String, Object> response = new HashMap<>();
            response.put("id", event.getId());
            response.put("matchId", matchId);
            response.put("narration", aresService.narrateEvent(matchId, event.getId()));

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{matchId}/events")
    public ResponseEntity<List<MatchEvent>> getEvents(@PathVariable UUID matchId) {
        return ResponseEntity.ok(
                matchEventRepository.findByMatch_IdOrderByCreatedAtAsc(matchId));
    }

    @PutMapping("/{id}/finish")
    public ResponseEntity<?> finishMatch(
            @PathVariable UUID id,
            @RequestBody Map<String, Object> body) {

        try {
            UUID winnerId = body.get("winnerId") != null
                    ? UUID.fromString((String) body.get("winnerId"))
                    : null;
            String scores = (String) body.get("scores");
            Integer fouls = (Integer) body.get("fouls");
            Long duration = body.get("duration") != null
                    ? ((Number) body.get("duration")).longValue()
                    : null;

            MatchResponse response = matchService.finishMatch(id, winnerId, scores, fouls, duration);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
