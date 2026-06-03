package br.com.bilhararena.controller;

import br.com.bilhararena.dto.PlayerDTO;
import br.com.bilhararena.model.Player;
import br.com.bilhararena.repository.PlayerRepository;
import br.com.bilhararena.service.PlayerService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/players")
public class PlayerController {

    private final PlayerService playerService;
    private final PlayerRepository playerRepository;

    public PlayerController(PlayerService playerService, PlayerRepository playerRepository) {
        this.playerService = playerService;
        this.playerRepository = playerRepository;
    }

    @GetMapping
    public ResponseEntity<List<PlayerDTO>> findAll() {
        return ResponseEntity.ok(playerService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlayerDTO> findById(@PathVariable UUID id) {
        return playerService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<PlayerDTO> findByUserId(@PathVariable UUID userId) {
        return playerService.findByUserId(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable UUID id, @RequestBody PlayerDTO dto) {
        try {
            PlayerDTO updated = playerService.update(id, dto);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        playerService.delete(id);
        return ResponseEntity.noContent().build();
    }

    /** Endpoint rápido para criar jogador sem usuário/login */
    @PostMapping("/quick-add")
    public ResponseEntity<?> quickAdd(@RequestBody Map<String, String> body) {
        try {
            String nickname = body.get("nickname");
            if (nickname == null || nickname.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Nome/apelido do jogador é obrigatório"));
            }
            if (playerRepository.existsByNickname(nickname.trim())) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Já existe um jogador com este apelido"));
            }

            // Criar um "usuário fantasma" anônimo para vincular
            Player player = new Player();
            player.setNickname(nickname.trim());
            player.setCity(body.getOrDefault("city", ""));
            player.setState(body.getOrDefault("state", ""));
            player = playerRepository.save(player);

            Map<String, Object> response = new HashMap<>();
            response.put("id", player.getId());
            response.put("nickname", player.getNickname());
            response.put("city", player.getCity());

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Erro ao criar jogador: " + e.getMessage()));
        }
    }
}
