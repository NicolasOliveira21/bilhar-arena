package br.com.bilhararena.controller;

import br.com.bilhararena.model.*;
import br.com.bilhararena.repository.*;
import br.com.bilhararena.service.BracketService;
import br.com.bilhararena.service.TournamentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public/tournament")
public class PublicTournamentController {

    private final TournamentService tournamentService;
    private final BracketService bracketService;
    private final TournamentRepository tournamentRepository;
    private final TournamentRoundRepository roundRepository;
    private final TournamentMatchRepository matchRepository;
    private final RankingRepository rankingRepository;

    public PublicTournamentController(TournamentService tournamentService,
                                       BracketService bracketService,
                                       TournamentRepository tournamentRepository,
                                       TournamentRoundRepository roundRepository,
                                       TournamentMatchRepository matchRepository,
                                       RankingRepository rankingRepository) {
        this.tournamentService = tournamentService;
        this.bracketService = bracketService;
        this.tournamentRepository = tournamentRepository;
        this.roundRepository = roundRepository;
        this.matchRepository = matchRepository;
        this.rankingRepository = rankingRepository;
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getPublicTournament(@PathVariable UUID id) {
        return tournamentService.findById(id)
                .map(tournament -> {
                    Map<String, Object> data = new HashMap<>();
                    data.put("id", tournament.getId());
                    data.put("name", tournament.getName());
                    data.put("description", tournament.getDescription());
                    data.put("status", tournament.getStatus().name());
                    data.put("currentPlayers", tournament.getCurrentPlayers());

                    // Bracket
                    try {
                        data.put("bracket", bracketService.getBracket(id));
                    } catch (IllegalArgumentException e) {
                        data.put("bracket", null);
                    }

                    // Players
                    data.put("players", tournamentService.getPlayers(id));

                    // Matches (all finished regular matches)
                    List<Map<String, Object>> matches = getAllMatches(id);
                    data.put("matches", matches);

                    // Champion
                    String champion = findChampion(id);
                    if (champion != null) data.put("champion", champion);

                    return ResponseEntity.ok(data);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/bracket")
    public ResponseEntity<?> getPublicBracket(@PathVariable UUID id) {
        try {
            return ResponseEntity.ok(bracketService.getBracket(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    private List<Map<String, Object>> getAllMatches(UUID tournamentId) {
        List<TournamentRound> rounds = roundRepository.findByTournament_IdOrderByRoundNumberAsc(tournamentId);
        List<Map<String, Object>> allMatches = new ArrayList<>();
        for (TournamentRound round : rounds) {
            List<TournamentMatch> matches = matchRepository.findByRound_IdOrderByMatchOrderAsc(round.getId());
            for (TournamentMatch m : matches) {
                if (!m.isBye()) {
                    Map<String, Object> dto = new HashMap<>();
                    dto.put("id", m.getId());
                    dto.put("roundName", round.getRoundName());
                    dto.put("matchOrder", m.getMatchOrder());
                    dto.put("finished", m.isFinished());

                    if (m.getPlayerA() != null) {
                        dto.put("playerA", m.getPlayerA().getNickname());
                    } else {
                        dto.put("playerA", m.getPlayerANickname());
                    }
                    if (m.getPlayerB() != null) {
                        dto.put("playerB", m.getPlayerB().getNickname());
                    } else {
                        dto.put("playerB", m.getPlayerBNickname());
                    }

                    dto.put("playerAScore", m.getPlayerAScore());
                    dto.put("playerBScore", m.getPlayerBScore());

                    if (m.getWinner() != null) {
                        dto.put("winner", m.getWinner().getNickname());
                    } else if (m.getWinnerNickname() != null) {
                        dto.put("winner", m.getWinnerNickname());
                    }

                    allMatches.add(dto);
                }
            }
        }
        return allMatches;
    }

    private String findChampion(UUID tournamentId) {
        Tournament tournament = tournamentRepository.findById(tournamentId).orElse(null);
        if (tournament == null || tournament.getStatus() != Tournament.TournamentStatus.FINISHED) return null;

        List<TournamentRound> rounds = roundRepository.findByTournament_IdOrderByRoundNumberAsc(tournamentId);
        if (rounds.isEmpty()) return null;

        TournamentRound lastRound = rounds.get(rounds.size() - 1);
        List<TournamentMatch> finalMatches = matchRepository.findByRound_IdOrderByMatchOrderAsc(lastRound.getId());
        for (TournamentMatch m : finalMatches) {
            if (m.isFinished()) {
                if (m.getWinner() != null) return m.getWinner().getNickname();
                if (m.getWinnerNickname() != null) return m.getWinnerNickname();
            }
        }
        return null;
    }
}
