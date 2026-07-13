package br.com.bilhararena.service;

import br.com.bilhararena.dto.MatchRequest;
import br.com.bilhararena.dto.MatchResponse;
import br.com.bilhararena.dto.MatchResponse.MatchEventDTO;
import br.com.bilhararena.model.*;
import br.com.bilhararena.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatchService {

    private final MatchRepository matchRepository;
    private final MatchEventRepository matchEventRepository;
    private final PlayerRepository playerRepository;
    private final RulesetRepository rulesetRepository;
    private final RankingRepository rankingRepository;
    private final RankingService rankingService;
    private final StatisticRepository statisticRepository;

    public MatchService(MatchRepository matchRepository,
                        MatchEventRepository matchEventRepository,
                        PlayerRepository playerRepository,
                        RulesetRepository rulesetRepository,
                        RankingRepository rankingRepository,
                        RankingService rankingService,
                        StatisticRepository statisticRepository) {
        this.matchRepository = matchRepository;
        this.matchEventRepository = matchEventRepository;
        this.playerRepository = playerRepository;
        this.rulesetRepository = rulesetRepository;
        this.rankingRepository = rankingRepository;
        this.rankingService = rankingService;
        this.statisticRepository = statisticRepository;
    }

    @Transactional(readOnly = true)
    public List<MatchResponse> findAll() {
        return matchRepository.findByFinishedTrueOrderByFinishedAtDesc().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Optional<MatchResponse> findById(UUID id) {
        return matchRepository.findById(id).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public List<MatchResponse> findByPlayer(UUID playerId) {
        return matchRepository
                .findByPlayer1_IdOrPlayer2_IdOrderByStartedAtDesc(playerId, playerId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public MatchResponse createMatch(MatchRequest request) {
        Match.MatchMode mode;
        try {
            mode = Match.MatchMode.valueOf(request.getMode().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Modo inválido. Use COMPLETO ou RAPIDO");
        }

        Player player1 = playerRepository.findById(request.getPlayer1Id())
                .orElseThrow(() -> new IllegalArgumentException("Jogador 1 não encontrado"));
        Player player2 = playerRepository.findById(request.getPlayer2Id())
                .orElseThrow(() -> new IllegalArgumentException("Jogador 2 não encontrado"));

        if (player1.getId().equals(player2.getId())) {
            throw new IllegalArgumentException("Um jogador não pode jogar contra si mesmo");
        }

        Ruleset ruleset = null;
        if (request.getRulesetId() != null) {
            ruleset = rulesetRepository.findById(request.getRulesetId())
                    .orElseThrow(() -> new IllegalArgumentException("Regra não encontrada"));
        }

        Match match = new Match();
        match.setMode(mode);
        match.setPlayer1(player1);
        match.setPlayer2(player2);
        match.setRuleset(ruleset);
        match.setStartedAt(LocalDateTime.now());
        match.setFinished(false);

        // Modo RAPIDO: já finaliza com resultado
        if (mode == Match.MatchMode.RAPIDO) {
            if (request.getPlayer1Score() == null || request.getPlayer2Score() == null) {
                throw new IllegalArgumentException("Modo RAPIDO requer os placares dos dois jogadores");
            }

            match.setScores(request.getPlayer1Score() + "x" + request.getPlayer2Score());
            match.setFouls(0);
            match.setDuration(0L);
            match.setFinished(true);
            match.setFinishedAt(LocalDateTime.now());

            if (request.getPlayer1Score() > request.getPlayer2Score()) {
                match.setWinner(player1);
            } else if (request.getPlayer2Score() > request.getPlayer1Score()) {
                match.setWinner(player2);
            }
            // Empate = sem vencedor
        }

        match = matchRepository.save(match);

        // Se modo RAPIDO, já atualiza ranking e estatísticas
        if (match.isFinished()) {
            atualizarRankingEEstatisticas(match);
        }

        return toResponse(match);
    }

    @Transactional
    public MatchResponse finishMatch(UUID matchId, UUID winnerId, String scores, Integer fouls, Long duration) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Partida não encontrada"));

        if (match.isFinished()) {
            throw new IllegalStateException("Partida já foi finalizada");
        }

        if (winnerId != null) {
            Player winner = playerRepository.findById(winnerId)
                    .orElseThrow(() -> new IllegalArgumentException("Vencedor não encontrado"));
            match.setWinner(winner);
        }

        match.setScores(scores);
        match.setFouls(fouls != null ? fouls : 0);
        match.setDuration(duration != null ? duration : Duration.between(match.getStartedAt(), LocalDateTime.now()).toSeconds());
        match.setFinished(true);
        match.setFinishedAt(LocalDateTime.now());

        match = matchRepository.save(match);

        atualizarRankingEEstatisticas(match);

        return toResponse(match);
    }

    @Transactional
    public MatchEvent addEvent(UUID matchId, UUID playerId, String eventTypeStr,
                                Integer ballNumber, String penaltyTypeStr,
                                Integer penaltyValue, String description) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Partida não encontrada"));

        if (match.isFinished()) {
            throw new IllegalStateException("Partida já foi finalizada");
        }

        MatchEvent.EventType eventType;
        try {
            eventType = MatchEvent.EventType.valueOf(eventTypeStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Tipo de evento inválido");
        }

        Player player = null;
        if (playerId != null) {
            player = playerRepository.findById(playerId)
                    .orElseThrow(() -> new IllegalArgumentException("Jogador não encontrado"));
        }

        MatchEvent event = new MatchEvent();
        event.setMatch(match);
        event.setEventType(eventType);
        event.setPlayer(player);
        event.setBallNumber(ballNumber);
        event.setDescription(description);

        aplicarPenalidade(event, penaltyTypeStr, penaltyValue);

        return matchEventRepository.save(event);
    }

    /**
     * Aplica a regra de penalidade Jales-SP no evento.
     * DIRETA = +2 pontos, INDIRETA = +1 ponto.
     * Se penaltyTypeStr for informado, o penaltyValue é calculado pela regra.
     * Se apenas penaltyValue for informado (penaltyTypeStr null), usa o valor literal.
     * Eventos não-PENALTY são ignorados (no-op).
     */
    public void aplicarPenalidade(MatchEvent event, String penaltyTypeStr, Integer penaltyValue) {
        if (event.getEventType() != MatchEvent.EventType.PENALTY) return;

        if (penaltyTypeStr != null) {
            MatchEvent.PenaltyType penaltyType;
            try {
                penaltyType = MatchEvent.PenaltyType.valueOf(penaltyTypeStr.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Tipo de penalidade inválida. Use DIRETA ou INDIRETA");
            }
            event.setPenaltyType(penaltyType);
            event.setPenaltyValue(penaltyType == MatchEvent.PenaltyType.DIRETA ? 2 : 1);
        } else if (penaltyValue != null) {
            event.setPenaltyValue(penaltyValue);
        }
    }

    /**
     * Atualiza ranking ELO e estatísticas dos jogadores ao finalizar partida.
     * Regras:
     * - Ranking GERAL: todos os jogadores
     * - ELO simplificado: vencedor ganha pontos, perdedor perde pontos
     * - Diferença de pontos determina quantos são transferidos
     */
    private void atualizarRankingEEstatisticas(Match match) {
        if (match.getWinner() == null) return; // empate, sem alterações

        Player winner = match.getWinner();
        Player loser = match.getPlayer1().getId().equals(winner.getId())
                ? match.getPlayer2() : match.getPlayer1();

        // Atualiza ranking GERAL para ambos
        atualizarRankingJogador(winner, true, match);
        atualizarRankingJogador(loser, false, match);

        // Atualiza estatísticas para ambos
        atualizarEstatisticas(winner, match, true);
        atualizarEstatisticas(loser, match, false);
    }

    private void atualizarRankingJogador(Player player, boolean isWinner, Match match) {
        Ranking ranking = rankingRepository
                .findByPlayer_IdAndRankingType(player.getId(), Ranking.RankingType.GERAL)
                .orElseGet(() -> {
                    Ranking newRanking = new Ranking();
                    newRanking.setPlayer(player);
                    newRanking.setRankingType(Ranking.RankingType.GERAL);
                    newRanking.setPoints(1000);
                    return newRanking;
                });

        // Cálculo ELO simplificado
        // Fator K = 32 (padrão ELO)
        int k = 32;
        double expected = 1.0 / (1.0 + Math.pow(10, 0.0)); // rating igual = 0.5
        double score = isWinner ? 1.0 : 0.0;
        int pointsChange = (int) Math.round(k * (score - expected));

        ranking.setPoints(Math.max(0, ranking.getPoints() + pointsChange));

        if (isWinner) {
            ranking.setWins(ranking.getWins() + 1);
            ranking.setStreaks(Math.max(0, ranking.getStreaks() + 1));
        } else {
            ranking.setLosses(ranking.getLosses() + 1);
            ranking.setStreaks(Math.min(0, ranking.getStreaks() - 1));
        }

        rankingRepository.save(ranking);
    }

    private void atualizarEstatisticas(Player player, Match match, boolean isWinner) {
        Statistic stat = statisticRepository.findByPlayer_Id(player.getId())
                .orElseGet(() -> {
                    Statistic newStat = new Statistic();
                    newStat.setPlayer(player);
                    newStat.setTotalBalls(0);
                    newStat.setTotalFouls(0);
                    newStat.setPregos(0);
                    newStat.setTotalMatches(0);
                    return newStat;
                });

        long matchDuration = match.getDuration() != null ? match.getDuration() : 0;
        stat.setTotalMatches(stat.getTotalMatches() + 1);

        // Média de duração
        double currentAvg = stat.getAvgDuration() != null ? stat.getAvgDuration() : 0.0;
        int totalMatches = stat.getTotalMatches();
        stat.setAvgDuration(currentAvg + (matchDuration - currentAvg) / totalMatches);

        // Fastest win (para vencedor)
        if (isWinner) {
            if (stat.getFastestWin() == null || matchDuration < stat.getFastestWin()) {
                stat.setFastestWin(matchDuration > 0 ? matchDuration : null);
            }
        }

        // Longest match
        if (stat.getLongestMatch() == null || matchDuration > stat.getLongestMatch()) {
            stat.setLongestMatch(matchDuration > 0 ? matchDuration : null);
        }

        // Acumula bolas e faltas do modo COMPLETO
        if (match.getMode() == Match.MatchMode.COMPLETO) {
            List<MatchEvent> events = matchEventRepository.findByMatch_IdAndPlayer_Id(match.getId(), player.getId());

            int balls = (int) events.stream()
                    .filter(e -> e.getEventType() == MatchEvent.EventType.BALL_POCKETED)
                    .count();
            int fouls = (int) events.stream()
                    .filter(e -> e.getEventType() == MatchEvent.EventType.FOUL)
                    .count();
            int pregos = (int) events.stream()
                    .filter(e -> e.getEventType() == MatchEvent.EventType.PREGO)
                    .count();

            stat.setTotalBalls(stat.getTotalBalls() + balls);
            stat.setTotalFouls(stat.getTotalFouls() + fouls);
            stat.setPregos(stat.getPregos() + pregos);
        }

        statisticRepository.save(stat);
    }

    public MatchResponse toResponse(Match match) {
        MatchResponse response = new MatchResponse();
        response.setId(match.getId());
        response.setMode(match.getMode().name());

        if (match.getRuleset() != null) {
            response.setRulesetId(match.getRuleset().getId());
            response.setRulesetName(match.getRuleset().getName());
        }

        if (match.getPlayer1() != null) {
            response.setPlayer1Id(match.getPlayer1().getId());
            response.setPlayer1Nickname(match.getPlayer1().getNickname());
        }

        if (match.getPlayer2() != null) {
            response.setPlayer2Id(match.getPlayer2().getId());
            response.setPlayer2Nickname(match.getPlayer2().getNickname());
        }

        if (match.getWinner() != null) {
            response.setWinnerId(match.getWinner().getId());
            response.setWinnerNickname(match.getWinner().getNickname());
        }

        response.setScores(match.getScores());
        response.setFouls(match.getFouls());
        response.setDuration(match.getDuration());
        response.setStartedAt(match.getStartedAt());
        response.setFinishedAt(match.getFinishedAt());
        response.setFinished(match.isFinished());

        // Carrega eventos
        List<MatchEvent> events = matchEventRepository.findByMatch_IdOrderByCreatedAtAscIdAsc(match.getId());
        List<MatchEventDTO> eventDTOs = events.stream().map(this::toEventDTO).collect(Collectors.toList());
        response.setEvents(eventDTOs);

        // Computa turno atual (currentPlayerId / currentPlayerNickname)
        Map<UUID, String> playerNicknames = new HashMap<>();
        if (response.getPlayer1Id() != null) {
            playerNicknames.put(response.getPlayer1Id(), response.getPlayer1Nickname());
        }
        if (response.getPlayer2Id() != null) {
            playerNicknames.put(response.getPlayer2Id(), response.getPlayer2Nickname());
        }

        if (eventDTOs.isEmpty()) {
            // Primeiro turno: player1 começa
            response.setCurrentPlayerId(response.getPlayer1Id());
            response.setCurrentPlayerNickname(response.getPlayer1Nickname());
        } else {
            MatchEventDTO lastEvent = eventDTOs.get(eventDTOs.size() - 1);
            UUID lastPlayerId = lastEvent.getPlayerId();
            String type = lastEvent.getEventType();

            if (lastPlayerId == null) {
                response.setCurrentPlayerId(response.getPlayer1Id());
                response.setCurrentPlayerNickname(response.getPlayer1Nickname());
            } else if ("BALL_POCKETED".equals(type)) {
                // BALL_POCKETED → mesmo jogador continua
                response.setCurrentPlayerId(lastPlayerId);
                response.setCurrentPlayerNickname(playerNicknames.get(lastPlayerId));
            } else {
                // FOUL / PENALTY / PREGO → troca de turno
                UUID oppositeId = lastPlayerId.equals(response.getPlayer1Id())
                        ? response.getPlayer2Id() : response.getPlayer1Id();
                response.setCurrentPlayerId(oppositeId);
                response.setCurrentPlayerNickname(playerNicknames.get(oppositeId));
            }
        }

        return response;
    }

    private MatchEventDTO toEventDTO(MatchEvent event) {
        MatchEventDTO dto = new MatchEventDTO();
        dto.setId(event.getId());
        dto.setEventType(event.getEventType().name());
        if (event.getPlayer() != null) {
            dto.setPlayerId(event.getPlayer().getId());
            dto.setPlayerNickname(event.getPlayer().getNickname());
        }
        dto.setBallNumber(event.getBallNumber());
        dto.setPenaltyType(event.getPenaltyType() != null ? event.getPenaltyType().name() : null);
        dto.setPenaltyValue(event.getPenaltyValue());
        dto.setDescription(event.getDescription());
        return dto;
    }
}
