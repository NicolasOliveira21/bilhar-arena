package br.com.bilhararena.controller;

import br.com.bilhararena.config.JwtUtil;
import br.com.bilhararena.dto.LoginRequest;
import br.com.bilhararena.dto.RegisterRequest;
import br.com.bilhararena.model.Player;
import br.com.bilhararena.model.User;
import br.com.bilhararena.repository.PlayerRepository;
import br.com.bilhararena.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final PlayerRepository playerRepository;

    public AuthController(UserService userService, JwtUtil jwtUtil, PlayerRepository playerRepository) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
        this.playerRepository = playerRepository;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            User user = userService.register(request);
            Player player = playerRepository.findByUser_Id(user.getId())
                    .orElseThrow(() -> new RuntimeException("Erro ao criar jogador"));

            String token = jwtUtil.generateToken(user.getId().toString(), user.getEmail());

            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            response.put("userId", user.getId());
            response.put("playerId", player.getId());
            response.put("email", user.getEmail());
            response.put("name", user.getName());
            response.put("nickname", player.getNickname());

            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        Optional<User> userOpt = userService.authenticate(request);

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Email ou senha inválidos"));
        }

        User user = userOpt.get();
        Optional<Player> playerOpt = playerRepository.findByUser_Id(user.getId());

        String token = jwtUtil.generateToken(user.getId().toString(), user.getEmail());

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("userId", user.getId());
        response.put("playerId", playerOpt.map(Player::getId).orElse(null));
        response.put("email", user.getEmail());
        response.put("name", user.getName());
        response.put("nickname", playerOpt.map(Player::getNickname).orElse(null));

        return ResponseEntity.ok(response);
    }
}
