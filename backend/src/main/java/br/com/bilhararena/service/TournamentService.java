package br.com.bilhararena.service;

import br.com.bilhararena.model.Player;
import br.com.bilhararena.model.Tournament;
import br.com.bilhararena.model.TournamentPlayer;
import br.com.bilhararena.repository.PlayerRepository;
import br.com.bilhararena.repository.TournamentMatchRepository;
import br.com.bilhararena.repository.TournamentPlayerRepository;
import br.com.bilhararena.repository.TournamentRepository;
import br.com.bilhararena.repository.TournamentRoundRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class TournamentService {

    private final TournamentRepository tournamentRepository;
    private final TournamentPlayerRepository tournamentPlayerRepository;
    private final TournamentRoundRepository tournamentRoundRepository;
    private final TournamentMatchRepository tournamentMatchRepository;
    private final PlayerRepository playerRepository;

    public TournamentService(TournamentRepository tournamentRepository,
                             TournamentPlayerRepository tournamentPlayerRepository,
                             TournamentRoundRepository tournamentRoundRepository,
                             TournamentMatchRepository tournamentMatchRepository,
                             PlayerRepository playerRepository) {
        this.tournamentRepository = tournamentRepository;
        this.tournamentPlayerRepository = tournamentPlayerRepository;
        this.tournamentRoundRepository = tournamentRoundRepository;
        this.tournamentMatchRepository = tournamentMatchRepository;
        this.playerRepository = playerRepository;
    }

    @Transactional(readOnly = true)
    public List<Tournament> findAll() {
        List<Tournament> tournaments = tournamentRepository.findAll();
        for (Tournament t : tournaments) {
            t.setCurrentPlayers((int) tournamentPlayerRepository.countByTournament_Id(t.getId()));
        }
        return tournaments;
    }

    @Transactional(readOnly = true)
    public Optional<Tournament> findById(UUID id) {
        Optional<Tournament> opt = tournamentRepository.findById(id);
        opt.ifPresent(t -> t.setCurrentPlayers(
                (int) tournamentPlayerRepository.countByTournament_Id(t.getId())));
        return opt;
    }

    @Transactional
    public Tournament create(Tournament tournament) {
        tournament.setStatus(Tournament.TournamentStatus.DRAFT);
        return tournamentRepository.save(tournament);
    }

    @Transactional
    public Tournament update(UUID id, Tournament updated) {
        Tournament tournament = tournamentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Torneio não encontrado"));

        // Regra 1: só permite edição enquanto DRAFT ou OPEN
        if (tournament.getStatus() != Tournament.TournamentStatus.DRAFT &&
            tournament.getStatus() != Tournament.TournamentStatus.OPEN) {
            throw new IllegalStateException(
                    "Torneio em andamento ou finalizado não pode ser editado");
        }

        // Regra 2: maxPlayers não pode ser reduzido abaixo dos inscritos
        if (updated.getMaxPlayers() != null) {
            long enrolled = tournamentPlayerRepository.findByTournament_Id(id).size();
            if (updated.getMaxPlayers() < enrolled) {
                throw new IllegalStateException(
                        "maxPlayers não pode ser menor que o número de jogadores inscritos");
            }
        }

        // Regra 3: null-check em todos os campos (consistente com PlayerService)
        if (updated.getName() != null) tournament.setName(updated.getName());
        if (updated.getDescription() != null) tournament.setDescription(updated.getDescription());
        if (updated.getMaxPlayers() != null) tournament.setMaxPlayers(updated.getMaxPlayers());
        if (updated.getMinPlayers() != null) tournament.setMinPlayers(updated.getMinPlayers());
        if (updated.getStartDate() != null) tournament.setStartDate(updated.getStartDate());
        if (updated.getEndDate() != null) tournament.setEndDate(updated.getEndDate());
        if (updated.getStatus() != null) tournament.setStatus(updated.getStatus());

        return tournamentRepository.save(tournament);
    }

    @Transactional
    public void delete(UUID id) {
        // Delete related data first
        tournamentMatchRepository.deleteByRound_Tournament_Id(id);
        tournamentRoundRepository.deleteByTournament_Id(id);
        tournamentPlayerRepository.deleteByTournament_Id(id);
        tournamentRepository.deleteById(id);
    }

    @Transactional
    public TournamentPlayer registerPlayerDirect(UUID tournamentId, String nickname, String city) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new IllegalArgumentException("Torneio não encontrado"));

        if (tournament.getStatus() != Tournament.TournamentStatus.DRAFT &&
            tournament.getStatus() != Tournament.TournamentStatus.OPEN) {
            throw new IllegalStateException("Torneio não está aceitando inscrições");
        }

        long currentPlayers = tournamentPlayerRepository.findByTournament_Id(tournamentId).size();
        if (tournament.getMaxPlayers() != null && currentPlayers >= tournament.getMaxPlayers()) {
            throw new IllegalStateException("Torneio lotado");
        }

        TournamentPlayer tp = new TournamentPlayer();
        tp.setTournament(tournament);
        tp.setTempNickname(nickname);
        tp.setTempCity(city);
        tp.setSeed((int) currentPlayers + 1);

        return tournamentPlayerRepository.save(tp);
    }

    @Transactional
    public TournamentPlayer registerPlayer(UUID tournamentId, UUID playerId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new IllegalArgumentException("Torneio não encontrado"));
        Player player = playerRepository.findById(playerId)
                .orElseThrow(() -> new IllegalArgumentException("Jogador não encontrado"));

        if (tournament.getStatus() != Tournament.TournamentStatus.OPEN &&
            tournament.getStatus() != Tournament.TournamentStatus.DRAFT) {
            throw new IllegalStateException("Torneio não está aceitando inscrições");
        }

        long currentPlayers = tournamentPlayerRepository.findByTournament_Id(tournamentId).size();
        if (tournament.getMaxPlayers() != null && currentPlayers >= tournament.getMaxPlayers()) {
            throw new IllegalStateException("Torneio lotado");
        }

        TournamentPlayer tp = new TournamentPlayer();
        tp.setTournament(tournament);
        tp.setPlayer(player);
        tp.setSeed((int) currentPlayers + 1);

        return tournamentPlayerRepository.save(tp);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getPlayers(UUID tournamentId) {
        return tournamentPlayerRepository.findByTournament_Id(tournamentId)
                .stream()
                .map(tp -> {
                    Map<String, Object> playerData = new HashMap<>();
                    if (tp.getPlayer() != null) {
                        playerData.put("id", tp.getPlayer().getId());
                        playerData.put("nickname", tp.getPlayer().getNickname());
                        playerData.put("city", tp.getPlayer().getCity());
                    } else {
                        playerData.put("id", tp.getId().toString());
                        playerData.put("nickname", tp.getTempNickname());
                        playerData.put("city", tp.getTempCity());
                        playerData.put("tempOnly", true);
                    }
                    Map<String, Object> result = new HashMap<>();
                    result.put("id", tp.getId());
                    result.put("player", playerData);
                    result.put("seed", tp.getSeed());
                    result.put("eliminated", tp.isEliminated());
                    return result;
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public Tournament changeStatus(UUID id, Tournament.TournamentStatus status) {
        Tournament tournament = tournamentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Torneio não encontrado"));
        tournament.setStatus(status);
        return tournamentRepository.save(tournament);
    }
}
