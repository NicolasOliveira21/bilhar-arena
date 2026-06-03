package br.com.bilhararena.service;

import br.com.bilhararena.dto.LoginRequest;
import br.com.bilhararena.dto.RegisterRequest;
import br.com.bilhararena.model.Player;
import br.com.bilhararena.model.User;
import br.com.bilhararena.repository.PlayerRepository;
import br.com.bilhararena.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PlayerRepository playerRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       PlayerRepository playerRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.playerRepository = playerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email já cadastrado");
        }
        if (playerRepository.existsByNickname(request.getNickname())) {
            throw new IllegalArgumentException("Nickname já está em uso");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));

        user = userRepository.save(user);

        Player player = new Player();
        player.setUser(user);
        player.setNickname(request.getNickname());
        player.setCity(request.getCity());
        player.setState(request.getState());
        playerRepository.save(player);

        return user;
    }

    public Optional<User> authenticate(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
                return Optional.of(user);
            }
        }
        return Optional.empty();
    }

    public Optional<User> findById(UUID id) {
        return userRepository.findById(id);
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }
}
