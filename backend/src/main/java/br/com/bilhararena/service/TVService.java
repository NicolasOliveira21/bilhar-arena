package br.com.bilhararena.service;

import br.com.bilhararena.model.*;
import br.com.bilhararena.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TVService {

    private final TournamentRepository tournamentRepository;
    private final TournamentRoundRepository roundRepository;
    private final TournamentMatchRepository matchRepository;
    private final TournamentPlayerRepository tournamentPlayerRepository;
    private final RankingRepository rankingRepository;
    private final SponsorRepository sponsorRepository;

    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("HH:mm");

    public TVService(TournamentRepository tournamentRepository,
                     TournamentRoundRepository roundRepository,
                     TournamentMatchRepository matchRepository,
                     TournamentPlayerRepository tournamentPlayerRepository,
                     RankingRepository rankingRepository,
                     SponsorRepository sponsorRepository) {
        this.tournamentRepository = tournamentRepository;
        this.roundRepository = roundRepository;
        this.matchRepository = matchRepository;
        this.tournamentPlayerRepository = tournamentPlayerRepository;
        this.rankingRepository = rankingRepository;
        this.sponsorRepository = sponsorRepository;
    }

    @Transactional(readOnly = true)
    public Optional<Tournament> findActiveTournament() {
        // Try IN_PROGRESS first, then most recent OPEN, then most recent FINISHED
        List<Tournament> inProgress = tournamentRepository.findByStatusOrderByCreatedAtDesc(
                Tournament.TournamentStatus.IN_PROGRESS);
        if (!inProgress.isEmpty()) return Optional.of(inProgress.get(0));

        List<Tournament> open = tournamentRepository.findByStatusOrderByCreatedAtDesc(
                Tournament.TournamentStatus.OPEN);
        if (!open.isEmpty()) return Optional.of(open.get(0));

        List<Tournament> finished = tournamentRepository.findByStatusOrderByCreatedAtDesc(
                Tournament.TournamentStatus.FINISHED);
        if (!finished.isEmpty()) return Optional.of(finished.get(0));

        return Optional.empty();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getTVData(UUID tournamentId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new IllegalArgumentException("Torneio não encontrado"));

        Map<String, Object> data = new HashMap<>();

        // Basic tournament info
        data.put("tournamentId", tournament.getId());
        data.put("tournamentName", tournament.getName());
        data.put("status", tournament.getStatus().name());
        data.put("currentTime", LocalDateTime.now().format(TIME_FORMAT));
        data.put("round", getCurrentRoundName(tournamentId));

        // Current match (first unfinished, ordered by round then match order)
        Map<String, Object> currentMatch = findCurrentMatch(tournamentId);
        if (currentMatch != null) data.put("currentMatch", currentMatch);

        // Next match
        Map<String, Object> nextMatch = findNextMatch(tournamentId);
        if (nextMatch != null) data.put("nextMatch", nextMatch);

        // Top 5 ranking
        List<Map<String, Object>> top5 = getTopRanking(5);
        data.put("rankingTop5", top5);

        // Bracket (simplified for TV)
        Map<String, Object> bracket = getTVBracket(tournamentId);
        if (bracket != null) data.put("bracket", bracket);

        // Sponsors
        List<Map<String, Object>> sponsors = getTournamentSponsors(tournamentId);
        data.put("sponsors", sponsors);

        // Champion
        String champion = findChampion(tournamentId);
        if (champion != null) {
            data.put("champion", champion);
        }

        return data;
    }

    private String getCurrentRoundName(UUID tournamentId) {
        List<TournamentRound> rounds = roundRepository.findByTournament_IdOrderByRoundNumberAsc(tournamentId);
        if (rounds.isEmpty()) return "";
        // Find the highest round that has at least one unfinished match
        for (int i = rounds.size() - 1; i >= 0; i--) {
            List<TournamentMatch> matches = matchRepository.findByRound_IdOrderByMatchOrderAsc(rounds.get(i).getId());
            boolean hasUnfinished = matches.stream().anyMatch(m -> !m.isFinished() && !m.isBye());
            if (hasUnfinished) return rounds.get(i).getRoundName();
        }
        // All finished - return last round name
        return rounds.get(rounds.size() - 1).getRoundName();
    }

    private Map<String, Object> findCurrentMatch(UUID tournamentId) {
        List<TournamentRound> rounds = roundRepository.findByTournament_IdOrderByRoundNumberAsc(tournamentId);
        for (TournamentRound round : rounds) {
            List<TournamentMatch> matches = matchRepository.findByRound_IdOrderByMatchOrderAsc(round.getId());
            for (TournamentMatch m : matches) {
                if (!m.isFinished() && !m.isBye()) {
                    return matchToTVMap(m, round.getRoundName());
                }
            }
        }
        // No current match - get last finished match
        TournamentMatch lastFinished = null;
        for (TournamentRound round : rounds) {
            List<TournamentMatch> matches = matchRepository.findByRound_IdOrderByMatchOrderAsc(round.getId());
            for (TournamentMatch m : matches) {
                if (m.isFinished() && !m.isBye()) lastFinished = m;
            }
        }
        if (lastFinished != null) {
            UUID lastRoundId = lastFinished.getRound().getId();
            String roundName = rounds.stream()
                    .filter(r -> r.getId().equals(lastRoundId))
                    .findFirst().map(TournamentRound::getRoundName).orElse("");
            Map<String, Object> map = matchToTVMap(lastFinished, roundName);
            map.put("finished", true);
            return map;
        }
        return null;
    }

    private Map<String, Object> findNextMatch(UUID tournamentId) {
        List<TournamentRound> rounds = roundRepository.findByTournament_IdOrderByRoundNumberAsc(tournamentId);
        boolean foundUnfinished = false;
        for (TournamentRound round : rounds) {
            List<TournamentMatch> matches = matchRepository.findByRound_IdOrderByMatchOrderAsc(round.getId());
            for (TournamentMatch m : matches) {
                if (!m.isFinished() && !m.isBye()) {
                    // Skip the current match (first unfinished), look for next
                    if (!foundUnfinished) {
                        foundUnfinished = true;
                        continue;
                    }
                    // This is the next match after current
                    if (hasAnyPlayer(m)) {
                        return matchToTVMap(m, round.getRoundName());
                    }
                }
            }
        }
        return null;
    }

    private boolean hasAnyPlayer(TournamentMatch m) {
        return (m.getPlayerA() != null || m.getPlayerANickname() != null)
            || (m.getPlayerB() != null || m.getPlayerBNickname() != null);
    }

    private Map<String, Object> matchToTVMap(TournamentMatch m, String roundName) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", m.getId());
        map.put("roundName", roundName);

        if (m.getPlayerA() != null) {
            map.put("playerA", m.getPlayerA().getNickname());
            map.put("playerACity", m.getPlayerA().getCity());
        } else {
            map.put("playerA", m.getPlayerANickname());
            map.put("playerACity", m.getPlayerACity());
        }

        if (m.getPlayerB() != null) {
            map.put("playerB", m.getPlayerB().getNickname());
            map.put("playerBCity", m.getPlayerB().getCity());
        } else {
            map.put("playerB", m.getPlayerBNickname());
            map.put("playerBCity", m.getPlayerBCity());
        }

        map.put("playerAScore", m.getPlayerAScore());
        map.put("playerBScore", m.getPlayerBScore());
        map.put("finished", m.isFinished());

        if (m.getWinner() != null) {
            map.put("winner", m.getWinner().getNickname());
        } else if (m.getWinnerNickname() != null) {
            map.put("winner", m.getWinnerNickname());
        }

        return map;
    }

    private List<Map<String, Object>> getTopRanking(int limit) {
        List<Ranking> rankings = rankingRepository.findByRankingTypeOrderByPointsDesc(Ranking.RankingType.GERAL);
        return rankings.stream()
                .limit(limit)
                .map(r -> {
                    Map<String, Object> entry = new HashMap<>();
                    entry.put("nickname", r.getPlayer().getNickname());
                    entry.put("city", r.getPlayer().getCity());
                    entry.put("points", r.getPoints());
                    entry.put("wins", r.getWins());
                    entry.put("losses", r.getLosses());
                    return entry;
                })
                .collect(Collectors.toList());
    }

    private Map<String, Object> getTVBracket(UUID tournamentId) {
        List<TournamentRound> rounds = roundRepository.findByTournament_IdOrderByRoundNumberAsc(tournamentId);
        if (rounds.isEmpty()) return null;

        Map<Integer, List<Map<String, Object>>> roundData = new LinkedHashMap<>();
        for (TournamentRound round : rounds) {
            List<TournamentMatch> matches = matchRepository.findByRound_IdOrderByMatchOrderAsc(round.getId());
            List<Map<String, Object>> matchDTOs = matches.stream()
                    .filter(m -> !m.isBye())
                    .map(m -> matchToTVMap(m, round.getRoundName()))
                    .collect(Collectors.toList());
            if (!matchDTOs.isEmpty()) {
                roundData.put(round.getRoundNumber(), matchDTOs);
            }
        }

        Map<String, Object> bracket = new HashMap<>();
        bracket.put("rounds", roundData);
        bracket.put("totalRounds", rounds.size());
        return bracket;
    }

    private List<Map<String, Object>> getTournamentSponsors(UUID tournamentId) {
        Tournament tournament = tournamentRepository.findById(tournamentId).orElse(null);
        if (tournament == null) return List.of();

        Set<Sponsor> sponsors = tournament.getSponsors();
        if (sponsors == null || sponsors.isEmpty()) {
            // Fallback: return global enabled sponsors
            return sponsorRepository.findByEnabledTrueOrderByDisplayOrderAsc()
                    .stream()
                    .map(this::sponsorToMap)
                    .collect(Collectors.toList());
        }

        return sponsors.stream()
                .filter(Sponsor::isEnabled)
                .sorted(Comparator.comparingInt(s -> s.getDisplayOrder() != null ? s.getDisplayOrder() : 0))
                .map(this::sponsorToMap)
                .collect(Collectors.toList());
    }

    private Map<String, Object> sponsorToMap(Sponsor s) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", s.getId());
        map.put("name", s.getName());
        // Truncate large base64 logos to avoid JSON parse issues on legacy TV browsers
        String logo = s.getLogo();
        if (logo != null && logo.length() > 500) {
            map.put("logo", null);
            map.put("hasLogo", false);
        } else {
            map.put("logo", logo);
            map.put("hasLogo", logo != null && !logo.isEmpty());
        }
        map.put("website", s.getWebsite());
        return map;
    }

    private String findChampion(UUID tournamentId) {
        Tournament tournament = tournamentRepository.findById(tournamentId).orElse(null);
        if (tournament == null || tournament.getStatus() != Tournament.TournamentStatus.FINISHED) return null;

        List<TournamentRound> rounds = roundRepository.findByTournament_IdOrderByRoundNumberAsc(tournamentId);
        if (rounds.isEmpty()) return null;

        // Last round is the final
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
