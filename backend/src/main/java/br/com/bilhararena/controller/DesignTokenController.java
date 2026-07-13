package br.com.bilhararena.controller;

import br.com.bilhararena.model.DesignToken;
import br.com.bilhararena.repository.DesignTokenRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/design-tokens")
public class DesignTokenController {

    private final DesignTokenRepository repository;

    public DesignTokenController(DesignTokenRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> findAll() {
        var tokens = repository.findAllByOrderByNamespaceAscKeyAsc();
        return ResponseEntity.ok(Map.of("tokens", tokens));
    }
}
