package br.com.bilhararena.service;

import br.com.bilhararena.dto.PlayerDTO;
import br.com.bilhararena.model.Player;
import br.com.bilhararena.model.Ranking;
import br.com.bilhararena.model.Statistic;
import br.com.bilhararena.model.User;
import br.com.bilhararena.repository.PlayerRepository;
import br.com.bilhararena.repository.RankingRepository;
import br.com.bilhararena.repository.StatisticRepository;
import br.com.bilhararena.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PlayerService {

    private final PlayerRepository playerRepository;
    private final UserRepository userRepository;
    private final RankingRepository rankingRepository;
    private final StatisticRepository statisticRepository;

    public PlayerService(PlayerRepository playerRepository,
                         UserRepository userRepository,
                         RankingRepository rankingRepository,
                         StatisticRepository statisticRepository) {
        this.playerRepository = playerRepository;
        this.userRepository = userRepository;
        this.rankingRepository = rankingRepository;
        this.statisticRepository = statisticRepository;
    }

    @Transactional(readOnly = true)
    public List<PlayerDTO> findAll() {
        return playerRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public Optional<PlayerDTO> findById(UUID id) {
        return playerRepository.findById(id).map(this::toDTO);
    }

    public Optional<PlayerDTO> findByUserId(UUID userId) {
        return playerRepository.findByUser_Id(userId).map(this::toDTO);
    }

    public Optional<Player> findPlayerById(UUID id) {
        return playerRepository.findById(id);
    }

    @Transactional
    public PlayerDTO update(UUID id, PlayerDTO dto) {
        Player player = playerRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Jogador não encontrado"));

        if (dto.getNickname() != null && !dto.getNickname().equals(player.getNickname())) {
            if (playerRepository.existsByNickname(dto.getNickname())) {
                throw new IllegalArgumentException("Nickname já está em uso");
            }
            player.setNickname(dto.getNickname());
        }
        if (dto.getCity() != null) player.setCity(dto.getCity());
        if (dto.getState() != null) player.setState(dto.getState());

        player = playerRepository.save(player);
        return toDTO(player);
    }

    @Transactional
    public void delete(UUID id) {
        playerRepository.deleteById(id);
    }

    public PlayerDTO toDTO(Player player) {
        PlayerDTO dto = new PlayerDTO();
        dto.setId(player.getId());
        if (player.getUser() != null) {
            dto.setUserId(player.getUser().getId());
            User user = player.getUser();
            dto.setEmail(user.getEmail());
            dto.setName(user.getName());
            dto.setAvatarUrl(user.getAvatarUrl());
        }
        dto.setNickname(player.getNickname());
        dto.setCity(player.getCity());
        dto.setState(player.getState());

        return dto;
    }
}
