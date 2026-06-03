package br.com.bilhararena.controller;

import br.com.bilhararena.model.Ruleset;
import br.com.bilhararena.repository.RulesetRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/rulesets")
public class RulesetController {

    private final RulesetRepository rulesetRepository;

    public RulesetController(RulesetRepository rulesetRepository) {
        this.rulesetRepository = rulesetRepository;
    }

    @GetMapping
    public ResponseEntity<List<Ruleset>> findAll() {
        return ResponseEntity.ok(rulesetRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Ruleset> findById(@PathVariable UUID id) {
        return rulesetRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Ruleset ruleset) {
        try {
            if (ruleset.getName() == null || ruleset.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body("Nome do conjunto de regras é obrigatório");
            }
            if (ruleset.getType() == null || ruleset.getType().trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body("Tipo de regra é obrigatório");
            }
            Ruleset saved = rulesetRepository.save(ruleset);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erro ao criar regra: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable UUID id, @RequestBody Ruleset updated) {
        return rulesetRepository.findById(id)
                .map(existing -> {
                    if (updated.getName() != null) existing.setName(updated.getName());
                    if (updated.getType() != null) existing.setType(updated.getType());
                    if (updated.getConfig() != null) existing.setConfig(updated.getConfig());
                    return ResponseEntity.ok(rulesetRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        if (rulesetRepository.existsById(id)) {
            rulesetRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
