package br.com.bilhararena.controller;

import br.com.bilhararena.config.JwtUtil;
import br.com.bilhararena.dto.LoginRequest;
import br.com.bilhararena.dto.RegisterRequest;
import br.com.bilhararena.model.Player;
import br.com.bilhararena.model.User;
import br.com.bilhararena.repository.PlayerRepository;
import br.com.bilhararena.service.LoginAttemptService;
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
    private final LoginAttemptService loginAttemptService;

    public AuthController(UserService userService,
                           JwtUtil jwtUtil,
                           PlayerRepository playerRepository,
                           LoginAttemptService loginAttemptService) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
        this.playerRepository = playerRepository;
        this.loginAttemptService = loginAttemptService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            User user = userService.register(request);
            Player player = playerRepository.findByUser_Id(user.getId())
                    .orElseThrow(() -> new RuntimeException("Erro ao criar jogador"));

            String accessToken = jwtUtil.generateToken(user.getId().toString(), user.getEmail());
            String refreshToken = jwtUtil.generateRefreshToken(user.getId().toString(), user.getEmail());

            Map<String, Object> response = new HashMap<>();
            response.put("token", accessToken);
            response.put("refreshToken", refreshToken);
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
        // Check rate limiting
        String email = request.getEmail();
        if (loginAttemptService.isBlocked(email)) {
            long remainingSeconds = loginAttemptService.getRemainingBlockSeconds(email);
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of(
                            "error", "Muitas tentativas. Tente novamente em " + remainingSeconds + " segundos.",
                            "blockedUntil", remainingSeconds
                    ));
        }

        Optional<User> userOpt = userService.authenticate(request);

        if (userOpt.isEmpty()) {
            // Record failed attempt
            loginAttemptService.loginFailed(email);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Email ou senha inválidos"));
        }

        // Reset rate limit on success
        loginAttemptService.loginSucceeded(email);

        User user = userOpt.get();
        Optional<Player> playerOpt = playerRepository.findByUser_Id(user.getId());

        String accessToken = jwtUtil.generateToken(user.getId().toString(), user.getEmail());
        String refreshToken = jwtUtil.generateRefreshToken(user.getId().toString(), user.getEmail());

        Map<String, Object> response = new HashMap<>();
        response.put("token", accessToken);
        response.put("refreshToken", refreshToken);
        response.put("userId", user.getId());
        response.put("playerId", playerOpt.map(Player::getId).orElse(null));
        response.put("email", user.getEmail());
        response.put("name", user.getName());
        response.put("nickname", playerOpt.map(Player::getNickname).orElse(null));

        return ResponseEntity.ok(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@RequestBody Map<String, String> body) {
        String refreshToken = body.get("refreshToken");

        if (refreshToken == null || refreshToken.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Refresh token é obrigatório"));
        }

        if (!jwtUtil.isRefreshTokenValid(refreshToken)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Refresh token inválido ou expirado"));
        }

        String userId = jwtUtil.extractUserId(refreshToken);
        String email = jwtUtil.extractEmail(refreshToken);

        // Generate new tokens (token rotation)
        String newAccessToken = jwtUtil.generateToken(userId, email);
        String newRefreshToken = jwtUtil.generateRefreshToken(userId, email);

        Map<String, Object> response = new HashMap<>();
        response.put("token", newAccessToken);
        response.put("refreshToken", newRefreshToken);

        return ResponseEntity.ok(response);
    }
}
