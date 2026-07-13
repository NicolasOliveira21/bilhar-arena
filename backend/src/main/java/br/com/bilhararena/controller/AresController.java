package br.com.bilhararena.controller;

import br.com.bilhararena.model.MatchEvent;
import br.com.bilhararena.model.MatchEvent.EventType;
import br.com.bilhararena.model.Tournament;
import br.com.bilhararena.model.TournamentMatch;
import br.com.bilhararena.repository.MatchEventRepository;
import br.com.bilhararena.repository.MatchRepository;
import br.com.bilhararena.repository.TournamentMatchRepository;
import br.com.bilhararena.repository.TournamentRepository;
import br.com.bilhararena.service.AresService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/ares")
public class AresController {

    private final AresService aresService;
    private final MatchEventRepository matchEventRepository;
    private final TournamentRepository tournamentRepository;
    private final TournamentMatchRepository tournamentMatchRepository;

    public AresController(AresService aresService,
                          MatchEventRepository matchEventRepository,
                          TournamentRepository tournamentRepository,
                          TournamentMatchRepository tournamentMatchRepository) {
        this.aresService = aresService;
        this.matchEventRepository = matchEventRepository;
        this.tournamentRepository = tournamentRepository;
        this.tournamentMatchRepository = tournamentMatchRepository;
    }

    @GetMapping("/narrate/{matchId}")
    public ResponseEntity<?> narrateMatch(@PathVariable UUID matchId) {
        try {
            Map<String, Object> state = aresService.narrateMatchState(matchId);
            return ResponseEntity.ok(state);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/narrate/{matchId}/last")
    public ResponseEntity<?> narrateLastEvent(@PathVariable UUID matchId) {
        try {
            List<MatchEvent> events =
                    matchEventRepository.findByMatch_IdOrderByCreatedAtAscIdAsc(matchId);
            if (events.isEmpty()) {
                return ResponseEntity.ok(Map.of(
                        "narration", "Nenhum evento registrado ainda.",
                        "hasEvents", false));
            }
            MatchEvent lastEvent = events.get(events.size() - 1);
            String narration = aresService.narrateEvent(matchId, lastEvent.getId());

            Map<String, Object> response = new HashMap<>();
            response.put("narration", narration);
            response.put("hasEvents", true);
            response.put("eventId", lastEvent.getId());
            response.put("eventType", lastEvent.getEventType().name());
            response.put("timestamp", lastEvent.getCreatedAt());

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/tournament/{tournamentId}")
    public ResponseEntity<?> narrateTournament(@PathVariable UUID tournamentId) {
        try {
            Map<String, Object> result = aresService.narrateTournament(tournamentId);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/tournament/{tournamentId}/match/{matchId}")
    public ResponseEntity<?> narrateTournamentMatch(
            @PathVariable UUID tournamentId,
            @PathVariable UUID matchId,
            @RequestParam(defaultValue = "UPDATE") String event) {
        try {
            String narration;
            if ("START".equalsIgnoreCase(event)) {
                narration = aresService.narrateTournamentMatchStart(tournamentId, matchId);
            } else if ("FINISH".equalsIgnoreCase(event)) {
                narration = aresService.narrateTournamentMatchFinish(tournamentId, matchId);
            } else {
                narration = aresService.narrateTournamentMatchUpdate(tournamentId, matchId);
            }
            return ResponseEntity.ok(Map.of("narration", narration));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/voice/settings")
    public ResponseEntity<Map<String, Object>> getVoiceOptions() {
        Map<String, Object> options = new HashMap<>();
        options.put("personalities", List.of("FORMAL", "AMIGAVEL", "ARENA", "NARRADOR"));
        options.put("providers", List.of("GOOGLE_TTS", "ANDROID_TTS", "SYSTEM_DEFAULT"));
        options.put("defaultPersonality", "FORMAL");
        options.put("defaultProvider", "GOOGLE_TTS");
        return ResponseEntity.ok(options);
    }
}
