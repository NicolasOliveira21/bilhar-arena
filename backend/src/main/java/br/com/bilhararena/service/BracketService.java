package br.com.bilhararena.service;

import br.com.bilhararena.model.*;
import br.com.bilhararena.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BracketService {

    private final TournamentRepository tournamentRepository;
    private final TournamentRoundRepository roundRepository;
    private final TournamentMatchRepository matchRepository;
    private final TournamentPlayerRepository tournamentPlayerRepository;
    private final PlayerRepository playerRepository;

    public BracketService(TournamentRepository tournamentRepository,
                          TournamentRoundRepository roundRepository,
                          TournamentMatchRepository matchRepository,
                          TournamentPlayerRepository tournamentPlayerRepository,
                          PlayerRepository playerRepository) {
        this.tournamentRepository = tournamentRepository;
        this.roundRepository = roundRepository;
        this.matchRepository = matchRepository;
        this.tournamentPlayerRepository = tournamentPlayerRepository;
        this.playerRepository = playerRepository;
    }

    /** Calculate next power of 2 */
    public static int nextPowerOf2(int n) {
        if (n <= 1) return 2;
        int p = 1;
        while (p < n) p <<= 1;
        return p;
    }

    /** Calculate number of rounds needed */
    public static int calculateRounds(int playerCount) {
        return (int) Math.ceil(Math.log(nextPowerOf2(playerCount)) / Math.log(2));
    }

    /** Generate round names */
    public static String getRoundName(int roundNumber, int totalRounds) {
        int fromEnd = totalRounds - roundNumber;
        return switch (fromEnd) {
            case 0 -> "Final";
            case 1 -> "Semifinal";
            case 2 -> "Quartas de Final";
            case 3 -> "Oitavas de Final";
            case 4 -> "16 Avos de Final";
            case 5 -> "32 Avos de Final";
            case 6 -> "64 Avos de Final";
            default -> "Rodada " + (roundNumber + 1);
        };
    }

    /**
     * Generate a complete single-elimination bracket.
     * Works for ANY number of participants.
     */
    @Transactional
    public Map<String, Object> generateBracket(UUID tournamentId, String drawMode) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new IllegalArgumentException("Torneio não encontrado"));

        // Clear existing bracket data
        matchRepository.deleteByRound_Tournament_Id(tournamentId);
        roundRepository.deleteByTournament_Id(tournamentId);

        // Get registered players
        List<TournamentPlayer> registered = tournamentPlayerRepository.findByTournament_Id(tournamentId);

        if (registered.isEmpty()) {
            throw new IllegalArgumentException("Nenhum jogador inscrito no torneio");
        }

        // Build contestant list (support both real Player and temp-only)
        List<Map.Entry<String, String>> contestants = new ArrayList<>(); // id/name
        List<Player> playerRefs = new ArrayList<>(); // parallel to contestants
        for (TournamentPlayer tp : registered) {
            if (tp.getPlayer() != null) {
                contestants.add(Map.entry(tp.getPlayer().getId().toString(), tp.getPlayer().getNickname()));
                playerRefs.add(tp.getPlayer());
            } else if (tp.getTempNickname() != null) {
                contestants.add(Map.entry(tp.getId().toString(), tp.getTempNickname()));
                playerRefs.add(null);
            }
        }

        int playerCount = contestants.size();
        int totalSlots = nextPowerOf2(playerCount);
        int totalRounds = calculateRounds(playerCount);
        int byeCount = totalSlots - playerCount;

        // Shuffle players based on draw mode (shuffle both lists in sync)
        List<Integer> indices = new ArrayList<>();
        for (int i = 0; i < playerCount; i++) indices.add(i);
        SecureRandom shuffleRandom = new SecureRandom();
        for (int i = indices.size() - 1; i > 0; i--) {
            int j = shuffleRandom.nextInt(i + 1);
            Collections.swap(indices, i, j);
        }
        List<Map.Entry<String, String>> shuffled = new ArrayList<>();
        List<Player> shuffledRefs = new ArrayList<>();
        for (int idx : indices) {
            shuffled.add(contestants.get(idx));
            shuffledRefs.add(playerRefs.get(idx));
        }

        // Create rounds
        List<TournamentRound> rounds = new ArrayList<>();
        for (int r = 0; r < totalRounds; r++) {
            TournamentRound round = new TournamentRound();
            round.setTournament(tournament);
            round.setRoundNumber(r);
            round.setRoundName(getRoundName(r, totalRounds));
            round.setBracketType("WINNER");
            round = roundRepository.save(round);
            rounds.add(round);
        }

        // Calculate matches per round
        // Round 0 (first): totalSlots / 2 matches
        Map<Integer, List<TournamentMatch>> roundMatches = new HashMap<>();

        // First round: create slots and place players + byes
        int matchesInFirstRound = totalSlots / 2;
        List<TournamentMatch> firstRoundMatches = new ArrayList<>();

        // Assign byes to random positions
        Set<Integer> byePositions = new HashSet<>();
        if (byeCount > 0) {
            SecureRandom random = new SecureRandom();
            while (byePositions.size() < byeCount) {
                byePositions.add(random.nextInt(totalSlots));
            }
        }

        int playerIndex = 0;
        for (int m = 0; m < matchesInFirstRound; m++) {
            TournamentMatch match = new TournamentMatch();
            match.setId(UUID.randomUUID());
            match.setRound(rounds.get(0));
            match.setMatchOrder(m);

            int slotA = m * 2;
            int slotB = m * 2 + 1;

            boolean aIsBye = byePositions.contains(slotA) || playerIndex >= playerCount;
            boolean bIsBye = byePositions.contains(slotB) || playerIndex >= playerCount;

            if (!aIsBye && playerIndex < playerCount) {
                Map.Entry<String, String> entry = shuffled.get(playerIndex);
                Player p = shuffledRefs.get(playerIndex);
                playerIndex++;
                if (p != null) {
                    match.setPlayerA(p);
                } else {
                    match.setPlayerANickname(entry.getValue());
                }
            }
            if (!bIsBye && playerIndex < playerCount) {
                Map.Entry<String, String> entry = shuffled.get(playerIndex);
                Player p = shuffledRefs.get(playerIndex);
                playerIndex++;
                if (p != null) {
                    match.setPlayerB(p);
                } else {
                    match.setPlayerBNickname(entry.getValue());
                }
            }

            // Only mark as total bye if neither player assigned
            if (match.getPlayerA() == null && match.getPlayerANickname() == null &&
                match.getPlayerB() == null && match.getPlayerBNickname() == null) {
                match.setBye(true);
            }

            match = matchRepository.save(match);
            firstRoundMatches.add(match);

            // Auto-advance single-player matches (BYE wins)
            boolean hasA = match.getPlayerA() != null || match.getPlayerANickname() != null;
            boolean hasB = match.getPlayerB() != null || match.getPlayerBNickname() != null;

            if (hasA && !hasB) {
                if (match.getPlayerA() != null) match.setWinner(match.getPlayerA());
                else match.setWinnerNickname(match.getPlayerANickname());
                match.setFinished(true);
                match.setBye(false);
                match = matchRepository.save(match);
            } else if (!hasA && hasB) {
                if (match.getPlayerB() != null) match.setWinner(match.getPlayerB());
                else match.setWinnerNickname(match.getPlayerBNickname());
                match.setFinished(true);
                match.setBye(false);
                match = matchRepository.save(match);
            }
        }
        roundMatches.put(0, firstRoundMatches);

        // Build subsequent rounds - connect winners to next matches
        for (int r = 1; r < totalRounds; r++) {
            int matchesInRound = totalSlots / (int) Math.pow(2, r + 1);
            List<TournamentMatch> prevMatches = roundMatches.get(r - 1);
            List<TournamentMatch> currentMatches = new ArrayList<>();

            for (int m = 0; m < matchesInRound; m++) {
                TournamentMatch match = new TournamentMatch();
                match.setId(UUID.randomUUID());
                match.setRound(rounds.get(r));
                match.setMatchOrder(m);

                // Connect from previous round: two matches feed into this one
                int prevIdxA = m * 2;
                int prevIdxB = m * 2 + 1;

                // Check if prev matches already have winners to advance
                String winnerAId = null;
                String winnerANickname = null;
                String winnerBId = null;
                String winnerBNickname = null;

                if (prevIdxA < prevMatches.size()) {
                    TournamentMatch prevA = prevMatches.get(prevIdxA);
                    prevA.setNextMatchId(match.getId());
                    prevA.setNextMatchPosition("A");
                    matchRepository.save(prevA);
                    if (prevA.isFinished() && prevA.getWinner() != null) {
                        winnerAId = prevA.getWinner().getId().toString();
                        winnerANickname = prevA.getWinner().getNickname();
                    } else if (prevA.isFinished() && prevA.getWinnerNickname() != null) {
                        winnerANickname = prevA.getWinnerNickname();
                    } else if (prevA.isFinished() && prevA.getPlayerANickname() != null) {
                        // Temp player won BYE
                        winnerANickname = prevA.getPlayerANickname();
                    } else if (prevA.isFinished() && prevA.getPlayerBNickname() != null) {
                        winnerBNickname = prevA.getPlayerBNickname();
                    }
                }
                if (prevIdxB < prevMatches.size()) {
                    TournamentMatch prevB = prevMatches.get(prevIdxB);
                    prevB.setNextMatchId(match.getId());
                    prevB.setNextMatchPosition("B");
                    matchRepository.save(prevB);
                    if (prevB.isFinished() && prevB.getWinner() != null) {
                        winnerBId = prevB.getWinner().getId().toString();
                        winnerBNickname = prevB.getWinner().getNickname();
                    } else if (prevB.isFinished() && prevB.getWinnerNickname() != null) {
                        winnerBNickname = prevB.getWinnerNickname();
                    } else if (prevB.isFinished() && prevB.getPlayerBNickname() != null) {
                        winnerBNickname = prevB.getPlayerBNickname();
                    } else if (prevB.isFinished() && prevB.getPlayerANickname() != null) {
                        winnerANickname = prevB.getPlayerANickname();
                    }
                }

                // Place winners
                if (winnerAId != null) {
                    playerRepository.findById(UUID.fromString(winnerAId)).ifPresent(match::setPlayerA);
                } else if (winnerANickname != null) {
                    match.setPlayerANickname(winnerANickname);
                }
                if (winnerBId != null) {
                    playerRepository.findById(UUID.fromString(winnerBId)).ifPresent(match::setPlayerB);
                } else if (winnerBNickname != null) {
                    match.setPlayerBNickname(winnerBNickname);
                }

                boolean hasA = match.getPlayerA() != null || match.getPlayerANickname() != null;
                boolean hasB = match.getPlayerB() != null || match.getPlayerBNickname() != null;

                if (hasA && !hasB) {
                    if (match.getPlayerA() != null) match.setWinner(match.getPlayerA());
                    else match.setWinnerNickname(match.getPlayerANickname());
                    match.setFinished(true);
                }

                match = matchRepository.save(match);
                currentMatches.add(match);
            }
            roundMatches.put(r, currentMatches);
        }

        // Update tournament status
        tournament.setStatus(Tournament.TournamentStatus.IN_PROGRESS);
        tournamentRepository.save(tournament);

        return buildBracketResponse(tournament, rounds, roundMatches);
    }

    /**
     * Draw/shuffle contestants using the specified mode.
     */
    private List<Map.Entry<String, String>> drawContestants(List<Map.Entry<String, String>> contestants, String drawMode) {
        SecureRandom random = new SecureRandom();
        List<Map.Entry<String, String>> copy = new ArrayList<>(contestants);

        switch (drawMode != null ? drawMode : "random") {
            case "numbered":
                Map<String, Integer> numbers = new HashMap<>();
                for (Map.Entry<String, String> c : copy) {
                    numbers.put(c.getKey(), random.nextInt(1000000));
                }
                copy.sort(Comparator.comparingInt(c -> numbers.get(c.getKey())));
                break;
            case "seed":
                break;
            case "random":
            default:
                for (int i = copy.size() - 1; i > 0; i--) {
                    int j = random.nextInt(i + 1);
                    Collections.swap(copy, i, j);
                }
                break;
        }
        return copy;
    }

    /**
     * Determine which player won by checking both entity and nickname string fields.
     */
    private boolean matchesPlayer(TournamentMatch match, String nickname, String slot) {
        if (nickname == null) return false;
        if ("A".equals(slot)) {
            if (match.getPlayerA() != null && nickname.equals(match.getPlayerA().getNickname())) return true;
            if (nickname.equals(match.getPlayerANickname())) return true;
        } else {
            if (match.getPlayerB() != null && nickname.equals(match.getPlayerB().getNickname())) return true;
            if (nickname.equals(match.getPlayerBNickname())) return true;
        }
        return false;
    }

    /**
     * Advance a winner in a match (update bracket).
     */
    @Transactional
    public TournamentMatch advanceWinner(UUID matchId, String winnerId, String winnerNickname, String scoreA, String scoreB) {
        TournamentMatch match = matchRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Partida não encontrada"));

        if (winnerId != null && !winnerId.isEmpty()) {
            try {
                Player winner = playerRepository.findById(UUID.fromString(winnerId))
                        .orElse(null);
                if (winner != null) {
                    match.setWinner(winner);
                }
            } catch (IllegalArgumentException e) {
                // Invalid UUID, try nickname
            }
        }

        // If no player winner found but we have a nickname, use nickname
        if (match.getWinner() == null && winnerNickname != null) {
            // Check both entity and string fields
            if (matchesPlayer(match, winnerNickname, "A")) {
                match.setWinnerNickname(winnerNickname);
            } else if (matchesPlayer(match, winnerNickname, "B")) {
                match.setWinnerNickname(winnerNickname);
            } else {
                // Fallback: set the nickname anyway if it matches neither slot
                // (shouldn't happen, but avoids silent failure)
                match.setWinnerNickname(winnerNickname);
            }
        } else if (match.getWinner() != null) {
            match.setWinnerNickname(match.getWinner().getNickname());
        }

        match.setPlayerAScore(scoreA != null ? scoreA : "");
        match.setPlayerBScore(scoreB != null ? scoreB : "");
        match.setFinished(true);
        match.setFinishedAt(LocalDateTime.now());
        match = matchRepository.save(match);

        // Advance winner to next match (by nickname or real player)
        String advanceNickname = null;
        if (match.getWinner() != null) {
            advanceNickname = match.getWinner().getNickname();
        } else if (match.getWinnerNickname() != null) {
            advanceNickname = match.getWinnerNickname();
        } else if (winnerNickname != null) {
            advanceNickname = winnerNickname;
        }

        if (match.getNextMatchId() != null && advanceNickname != null) {
            TournamentMatch nextMatch = matchRepository.findById(match.getNextMatchId()).orElse(null);
            if (nextMatch != null) {
                if ("A".equals(match.getNextMatchPosition())) {
                    if (match.getWinner() != null) {
                        nextMatch.setPlayerA(match.getWinner());
                    } else {
                        nextMatch.setPlayerANickname(advanceNickname);
                    }
                } else {
                    if (match.getWinner() != null) {
                        nextMatch.setPlayerB(match.getWinner());
                    } else {
                        nextMatch.setPlayerBNickname(advanceNickname);
                    }
                }
                matchRepository.save(nextMatch);
            }
        }

        return match;
    }

    /**
     * Get the full bracket structure for a tournament.
     */
    @Transactional(readOnly = true)
    public Map<String, Object> getBracket(UUID tournamentId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new IllegalArgumentException("Torneio não encontrado"));

        List<TournamentRound> rounds = roundRepository.findByTournament_IdOrderByRoundNumberAsc(tournamentId);
        Map<Integer, List<Map<String, Object>>> roundData = new LinkedHashMap<>();

        for (TournamentRound round : rounds) {
            List<TournamentMatch> matches = matchRepository.findByRound_IdOrderByMatchOrderAsc(round.getId());
            List<Map<String, Object>> matchDTOs = matches.stream().map(this::matchToMap).collect(Collectors.toList());
            roundData.put(round.getRoundNumber(), matchDTOs);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("tournamentId", tournamentId);
        response.put("tournamentName", tournament.getName());
        response.put("status", tournament.getStatus().name());
        response.put("totalRounds", rounds.size());
        response.put("rounds", roundData);

        List<TournamentPlayer> registered = tournamentPlayerRepository.findByTournament_Id(tournamentId);
        response.put("playerCount", registered.size());

        // Detect champion from the final round's match
        String champion = findChampionNickname(rounds, tournamentId);
        if (champion != null) {
            response.put("championNickname", champion);
        }

        return response;
    }

    /**
     * Find the champion's nickname by scanning the last round for a finished match.
     */
    private String findChampionNickname(List<TournamentRound> rounds, UUID tournamentId) {
        if (rounds.isEmpty()) return null;
        // Last round (highest roundNumber) is the final
        TournamentRound lastRound = rounds.get(rounds.size() - 1);
        List<TournamentMatch> finalMatches = matchRepository.findByRound_IdOrderByMatchOrderAsc(lastRound.getId());
        for (TournamentMatch m : finalMatches) {
            if (m.isFinished()) {
                if (m.getWinner() != null) return m.getWinner().getNickname();
                if (m.getWinnerNickname() != null) return m.getWinnerNickname();
                // Fallback: if we have exactly 2 players and only one left
                if (m.getPlayerA() != null && m.getPlayerB() == null) return m.getPlayerA().getNickname();
                if (m.getPlayerANickname() != null && m.getPlayerBNickname() == null) return m.getPlayerANickname();
                if (m.getPlayerB() != null && m.getPlayerA() == null) return m.getPlayerB().getNickname();
                if (m.getPlayerBNickname() != null && m.getPlayerANickname() == null) return m.getPlayerBNickname();
            }
        }
        return null;
    }

    private Map<String, Object> matchToMap(TournamentMatch m) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", m.getId());
        dto.put("matchOrder", m.getMatchOrder());
        dto.put("finished", m.isFinished());
        dto.put("isBye", m.isBye());
        dto.put("nextMatchId", m.getNextMatchId());
        dto.put("nextMatchPosition", m.getNextMatchPosition());

        if (m.getPlayerA() != null) {
            dto.put("playerAId", m.getPlayerA().getId());
            dto.put("playerANickname", m.getPlayerA().getNickname());
            dto.put("playerACity", m.getPlayerA().getCity());
        } else if (m.getPlayerANickname() != null) {
            dto.put("playerANickname", m.getPlayerANickname());
            dto.put("playerACity", m.getPlayerACity());
        }
        if (m.getPlayerB() != null) {
            dto.put("playerBId", m.getPlayerB().getId());
            dto.put("playerBNickname", m.getPlayerB().getNickname());
            dto.put("playerBCity", m.getPlayerB().getCity());
        } else if (m.getPlayerBNickname() != null) {
            dto.put("playerBNickname", m.getPlayerBNickname());
            dto.put("playerBCity", m.getPlayerBCity());
        }
        if (m.getWinner() != null) {
            dto.put("winnerId", m.getWinner().getId());
            dto.put("winnerNickname", m.getWinner().getNickname());
        } else if (m.getWinnerNickname() != null) {
            dto.put("winnerNickname", m.getWinnerNickname());
        }
        dto.put("playerAScore", m.getPlayerAScore());
        dto.put("playerBScore", m.getPlayerBScore());
        return dto;
    }

    private Map<String, Object> buildBracketResponse(Tournament tournament,
                                                       List<TournamentRound> rounds,
                                                       Map<Integer, List<TournamentMatch>> roundMatches) {
        Map<String, Object> response = new HashMap<>();
        response.put("tournamentId", tournament.getId());
        response.put("tournamentName", tournament.getName());
        response.put("status", tournament.getStatus().name());
        response.put("totalRounds", rounds.size());

        Map<Integer, List<Map<String, Object>>> roundData = new LinkedHashMap<>();
        for (TournamentRound round : rounds) {
            List<TournamentMatch> matches = roundMatches.get(round.getRoundNumber());
            if (matches != null) {
                roundData.put(round.getRoundNumber(),
                        matches.stream().map(this::matchToMap).collect(Collectors.toList()));
            }
        }
        response.put("rounds", roundData);

        // Detect champion from the final round
        String champion = findChampionNickname(rounds, tournament.getId());
        if (champion != null) {
            response.put("championNickname", champion);
        }

        return response;
    }
}
