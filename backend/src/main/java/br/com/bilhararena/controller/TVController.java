package br.com.bilhararena.controller;

import br.com.bilhararena.model.Tournament;
import br.com.bilhararena.service.TVService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/public")
public class TVController {

    private final TVService tvService;

    public TVController(TVService tvService) {
        this.tvService = tvService;
    }

    @GetMapping("/tournaments/active")
    public ResponseEntity<?> getActiveTournament() {
        return tvService.findActiveTournament()
                .map(t -> ResponseEntity.ok(Map.of(
                        "id", t.getId(),
                        "name", t.getName(),
                        "status", t.getStatus().name()
                )))
                .orElse(ResponseEntity.ok(Map.of()));
    }

    @GetMapping("/tv/{tournamentId}")
    public ResponseEntity<?> getTVData(@PathVariable UUID tournamentId) {
        try {
            Map<String, Object> data = tvService.getTVData(tournamentId);
            return ResponseEntity.ok(data);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping(value = "/tv/{tournamentId}/jsonp", produces = "application/javascript")
    public ResponseEntity<String> getTVDataJSONP(
            @PathVariable UUID tournamentId,
            @RequestParam(name = "callback", defaultValue = "tvCallback") String callback) {
        try {
            Map<String, Object> data = tvService.getTVData(tournamentId);
            // Convert to JSON string manually to avoid encoding issues
            String json = new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(data);
            String script = callback + "(" + json + ");";
            return ResponseEntity.ok(script);
        } catch (Exception e) {
            String errorScript = callback + "({error: '" + e.getMessage() + "'});";
            return ResponseEntity.ok(errorScript);
        }
    }
}
