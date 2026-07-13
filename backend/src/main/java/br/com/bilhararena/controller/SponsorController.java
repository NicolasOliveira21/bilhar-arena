package br.com.bilhararena.controller;

import br.com.bilhararena.model.Sponsor;
import br.com.bilhararena.service.SponsorService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/sponsors")
public class SponsorController {

    private final SponsorService sponsorService;

    public SponsorController(SponsorService sponsorService) {
        this.sponsorService = sponsorService;
    }

    @GetMapping
    public ResponseEntity<List<Sponsor>> findAll() {
        return ResponseEntity.ok(sponsorService.findAll());
    }

    @GetMapping("/enabled")
    public ResponseEntity<List<Sponsor>> findEnabled() {
        return ResponseEntity.ok(sponsorService.findEnabled());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Sponsor> findById(@PathVariable UUID id) {
        return sponsorService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Sponsor sponsor) {
        try {
            if (sponsor.getName() == null || sponsor.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Nome do patrocinador é obrigatório"));
            }
            Sponsor saved = sponsorService.create(sponsor);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable UUID id, @RequestBody Sponsor sponsor) {
        try {
            Sponsor updated = sponsorService.update(id, sponsor);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        sponsorService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
