package br.com.bilhararena.service;

import br.com.bilhararena.model.*;
import br.com.bilhararena.repository.MatchEventRepository;
import br.com.bilhararena.repository.MatchRepository;
import br.com.bilhararena.repository.TournamentMatchRepository;
import br.com.bilhararena.repository.TournamentRepository;
import br.com.bilhararena.repository.TournamentRoundRepository;
import br.com.bilhararena.repository.PlayerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Serviço de narração automática (Ares) - gera textos de narração
 * para eventos de partidas de sinuca/bilhar.
 */
@Service
public class AresService {

    private final MatchRepository matchRepository;
    private final MatchEventRepository matchEventRepository;
    private final PlayerRepository playerRepository;
    private final TournamentRepository tournamentRepository;
    private final TournamentMatchRepository tournamentMatchRepository;
    private final TournamentRoundRepository tournamentRoundRepository;

    public AresService(MatchRepository matchRepository,
                       MatchEventRepository matchEventRepository,
                       PlayerRepository playerRepository,
                       TournamentRepository tournamentRepository,
                       TournamentMatchRepository tournamentMatchRepository,
                       TournamentRoundRepository tournamentRoundRepository) {
        this.matchRepository = matchRepository;
        this.matchEventRepository = matchEventRepository;
        this.playerRepository = playerRepository;
        this.tournamentRepository = tournamentRepository;
        this.tournamentMatchRepository = tournamentMatchRepository;
        this.tournamentRoundRepository = tournamentRoundRepository;
    }

    /**
     * Gera narracao completa do torneio com todos os confrontos.
     * Narra toda a tabela: oitavas, quartas, semis e final,
     * com nomes dos jogadores e partidas que vao ocorrer.
     */
    @Transactional(readOnly = true)
    public Map<String, Object> narrateTournament(UUID tournamentId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new IllegalArgumentException("Torneio nao encontrado"));

        List<TournamentRound> rounds = tournamentRoundRepository
                .findByTournament_IdOrderByRoundNumberAsc(tournamentId);

        Map<String, Object> response = new HashMap<>();
        response.put("tournamentName", tournament.getName());
        response.put("status", tournament.getStatus().name());

        // Get matches per round
        Map<UUID, List<TournamentMatch>> matchesByRound = new LinkedHashMap<>();
        long total = 0;
        long finished = 0;
        for (TournamentRound round : rounds) {
            List<TournamentMatch> roundMatches = tournamentMatchRepository
                    .findByRound_IdOrderByMatchOrderAsc(round.getId());
            matchesByRound.put(round.getId(), roundMatches);
            total += roundMatches.size();
            finished += roundMatches.stream().filter(TournamentMatch::isFinished).count();
        }
        response.put("matchesFinished", finished);
        response.put("matchesTotal", total);

        // Find champion
        for (TournamentRound round : rounds) {
            List<TournamentMatch> roundMatches = matchesByRound.get(round.getId());
            roundMatches.stream()
                    .filter(m -> m.getWinner() != null && m.getNextMatchId() == null)
                    .findFirst()
                    .ifPresent(champ -> {
                        String champName = champ.getWinner() != null
                                ? champ.getWinner().getNickname()
                                : champ.getWinnerNickname();
                        response.put("champion", champName);
                    });
        }

        // ---- Build narration ----
        StringBuilder sb = new StringBuilder();
        sb.append("Ares informa: torneio ").append(tournament.getName()).append(". ");

        if (finished == total && total > 0) {
            // Tournament finished
            String champ = (String) response.get("champion");
            if (champ != null) {
                sb.append("Torneio encerrado! ").append(champ).append(" e o grande campeao! ");
            } else {
                sb.append("Torneio finalizado. ");
            }
            sb.append("Confira a trajetoria: ");
            for (TournamentRound round : rounds) {
                appendRoundNarration(sb, round, matchesByRound.get(round.getId()), true);
            }
        } else if (finished == 0) {
            // Tournament about to start - narrate the entire bracket
            sb.append("Tabela completa do torneio. ");
            for (TournamentRound round : rounds) {
                appendRoundNarration(sb, round, matchesByRound.get(round.getId()), false);
            }
            sb.append(total).append(" partidas no total. Boa sorte a todos!");
        } else {
            // Tournament in progress
            sb.append(finished).append(" de ").append(total).append(" partidas concluidas. ");
            for (TournamentRound round : rounds) {
                appendRoundNarration(sb, round, matchesByRound.get(round.getId()), false);
            }
            // Find and announce next match
            TournamentMatch nextMatch = null;
            for (TournamentRound round : rounds) {
                List<TournamentMatch> roundMatches = matchesByRound.get(round.getId());
                nextMatch = roundMatches.stream()
                        .filter(m -> !m.isFinished() && !m.isBye())
                        .findFirst().orElse(null);
                if (nextMatch != null) break;
            }
            if (nextMatch != null) {
                String a = getMatchPlayerName(nextMatch, true);
                String b = getMatchPlayerName(nextMatch, false);
                sb.append("Proxima partida: ").append(a).append(" contra ").append(b).append(". ");
            }
        }

        String narration = sb.toString().trim();
        response.put("narration", narration);
        return response;
    }

    /** Retorna o nome do jogador A ou B de uma partida de torneio */
    private String getMatchPlayerName(TournamentMatch m, boolean isPlayerA) {
        if (isPlayerA) {
            return m.getPlayerA() != null ? m.getPlayerA().getNickname()
                 : m.getPlayerANickname() != null ? m.getPlayerANickname()
                 : "A definir";
        } else {
            return m.getPlayerB() != null ? m.getPlayerB().getNickname()
                 : m.getPlayerBNickname() != null ? m.getPlayerBNickname()
                 : "A definir";
        }
    }

    /** Adiciona a narracao de uma rodada */
    private void appendRoundNarration(StringBuilder sb, TournamentRound round,
                                       List<TournamentMatch> matches, boolean showResults) {
        String roundLabel = round.getRoundName() != null ? round.getRoundName()
                : "Rodada " + round.getRoundNumber();

        long roundFinished = matches.stream().filter(TournamentMatch::isFinished).count();
        long roundTotal = matches.size();

        // Skip empty rounds or rounds with only BYEs pending
        boolean allPending = matches.stream().allMatch(m -> !m.isFinished() && m.isBye());
        if (matches.isEmpty() || allPending) return;

        sb.append(roundLabel).append(": ");

        if (showResults) {
            // Show results for each match
            for (int i = 0; i < matches.size(); i++) {
                TournamentMatch m = matches.get(i);
                String a = getMatchPlayerName(m, true);
                String b = getMatchPlayerName(m, false);
                if (m.isFinished()) {
                    String winner = m.getWinner() != null ? m.getWinner().getNickname()
                                  : m.getWinnerNickname() != null ? m.getWinnerNickname()
                                  : a;
                    sb.append(winner).append(" venceu ").append(a.equals(winner) ? b : a);
                    if (m.getPlayerAScore() != null && m.getPlayerBScore() != null) {
                        sb.append(" (").append(m.getPlayerAScore()).append("x").append(m.getPlayerBScore()).append(")");
                    }
                } else if (!m.isBye()) {
                    sb.append(a).append(" vs ").append(b);
                }
                if (i < matches.size() - 1) sb.append(", ");
            }
        } else {
            // Show match-ups
            if (roundFinished > 0 && roundFinished < roundTotal) {
                sb.append(roundFinished).append(" de ").append(roundTotal).append(" definidos. ");
            }
            for (int i = 0; i < matches.size(); i++) {
                TournamentMatch m = matches.get(i);
                if (m.isBye()) continue;
                String a = getMatchPlayerName(m, true);
                String b = getMatchPlayerName(m, false);
                if (m.isFinished()) {
                    String winner = m.getWinner() != null ? m.getWinner().getNickname()
                                  : m.getWinnerNickname() != null ? m.getWinnerNickname()
                                  : a;
                    sb.append(winner).append(" classificado");
                } else {
                    sb.append(a).append(" enfrenta ").append(b);
                }
                if (i < matches.size() - 1) sb.append(" | ");
            }
        }
        sb.append(". ");
    }

    // ─── Narracao de partidas de torneio (sequencial por acao do usuario) ───

    /** Narra o inicio de uma partida no torneio */
    @Transactional(readOnly = true)
    public String narrateTournamentMatchStart(UUID tournamentId, UUID matchId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new IllegalArgumentException("Torneio nao encontrado"));
        TournamentMatch match = tournamentMatchRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Partida nao encontrada"));

        String roundName = match.getRound().getRoundName() != null
                ? match.getRound().getRoundName()
                : "Rodada " + match.getRound().getRoundNumber();
        String playerA = getMatchPlayerName(match, true);
        String playerB = getMatchPlayerName(match, false);

        return "Ares informa: inicia a partida entre " + playerA + " e " + playerB
                + " nas " + roundName + " do torneio " + tournament.getName() + ".";
    }

    /** Narra o resultado de uma partida finalizada: quem venceu, para onde vai, e a proxima */
    @Transactional(readOnly = true)
    public String narrateTournamentMatchFinish(UUID tournamentId, UUID matchId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new IllegalArgumentException("Torneio nao encontrado"));
        TournamentMatch match = tournamentMatchRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Partida nao encontrada"));

        String roundName = match.getRound().getRoundName() != null
                ? match.getRound().getRoundName()
                : "Rodada " + match.getRound().getRoundNumber();
        String winner = match.getWinner() != null ? match.getWinner().getNickname()
                     : match.getWinnerNickname() != null ? match.getWinnerNickname()
                     : getMatchPlayerName(match, true);
        String playerA = getMatchPlayerName(match, true);
        String playerB = getMatchPlayerName(match, false);
        String loser = winner.equals(playerA) ? playerB : playerA;

        StringBuilder sb = new StringBuilder();
        sb.append("Ares informa: ").append(winner).append(" venceu ").append(loser);

        if (match.getPlayerAScore() != null && match.getPlayerBScore() != null) {
            sb.append(" por ").append(match.getPlayerAScore()).append(" a ").append(match.getPlayerBScore());
        }
        sb.append(" nas ").append(roundName).append(". ");

        // Check if there's a next match (advancement)
        if (match.getNextMatchId() != null) {
            // Find the next match to see who they'll face
            TournamentMatch nextMatch = tournamentMatchRepository.findById(match.getNextMatchId()).orElse(null);
            if (nextMatch != null) {
                // Determine which round the next match is in
                String nextRoundName = nextMatch.getRound().getRoundName() != null
                        ? nextMatch.getRound().getRoundName()
                        : "Rodada " + nextMatch.getRound().getRoundNumber();
                sb.append(winner).append(" avanca para as ").append(nextRoundName).append("! ");
            } else {
                // Try to figure out next round from the round number
                int nextRoundNum = match.getRound().getRoundNumber() + 1;
                String nextRoundLabel = getRoundNameByNumber(nextRoundNum, tournament);
                if (nextRoundLabel != null) {
                    sb.append(winner).append(" avanca para ").append(nextRoundLabel).append("! ");
                }
            }
        } else {
            // No next match — this is the final match! Champion!
            sb.append(winner).append(" e o grande campeao do torneio ").append(tournament.getName()).append("!");
            return sb.toString();
        }

        // Find the next match to be played in the tournament
        TournamentMatch next = findNextUnfinishedMatch(tournamentId, matchId);
        if (next != null) {
            String nextRound = next.getRound().getRoundName() != null
                    ? next.getRound().getRoundName()
                    : "Rodada " + next.getRound().getRoundNumber();
            String na = getMatchPlayerName(next, true);
            String nb = getMatchPlayerName(next, false);
            if (!na.equals("A definir") && !nb.equals("A definir")) {
                sb.append("Proxima partida: ").append(na).append(" contra ").append(nb)
                  .append(" nas ").append(nextRound).append(".");
            } else {
                sb.append("Aguardando definicao da proxima partida.");
            }
        }

        // Check if all matches in current round are done — announce round complete
        List<TournamentMatch> sameRound = tournamentMatchRepository
                .findByRound_IdOrderByMatchOrderAsc(match.getRound().getId());
        boolean allFinished = sameRound.stream().allMatch(m -> m.isFinished() || m.isBye());
        if (allFinished && match.getRound().getRoundNumber() > 1) {
            sb.append(" Rodada de ").append(roundName).append(" completa!");
        }

        return sb.toString().trim();
    }

    /** Narra uma atualizacao generica (partida em andamento, placar, etc) */
    @Transactional(readOnly = true)
    public String narrateTournamentMatchUpdate(UUID tournamentId, UUID matchId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new IllegalArgumentException("Torneio nao encontrado"));
        TournamentMatch match = tournamentMatchRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Partida nao encontrada"));

        String roundName = match.getRound().getRoundName() != null
                ? match.getRound().getRoundName()
                : "Rodada " + match.getRound().getRoundNumber();
        String playerA = getMatchPlayerName(match, true);
        String playerB = getMatchPlayerName(match, false);

        if (match.isFinished()) {
            return narrateTournamentMatchFinish(tournamentId, matchId);
        }
        return "Ares informa: " + playerA + " e " + playerB + " estao disputando as " + roundName + ".";
    }

    /** Encontra a proxima partida nao finalizada no torneio, ignorando BYEs */
    private TournamentMatch findNextUnfinishedMatch(UUID tournamentId, UUID currentMatchId) {
        List<TournamentRound> rounds = tournamentRoundRepository
                .findByTournament_IdOrderByRoundNumberAsc(tournamentId);
        boolean foundCurrent = false;
        for (TournamentRound round : rounds) {
            List<TournamentMatch> matches = tournamentMatchRepository
                    .findByRound_IdOrderByMatchOrderAsc(round.getId());
            for (TournamentMatch m : matches) {
                if (m.getId().equals(currentMatchId)) {
                    foundCurrent = true;
                    continue;
                }
                if (foundCurrent && !m.isFinished() && !m.isBye()
                        && m.getPlayerA() != null && m.getPlayerB() != null
                        && m.getPlayerANickname() != null && m.getPlayerBNickname() != null) {
                    return m;
                }
            }
        }
        // No next match found after current — check from start again
        for (TournamentRound round : rounds) {
            List<TournamentMatch> matches = tournamentMatchRepository
                    .findByRound_IdOrderByMatchOrderAsc(round.getId());
            for (TournamentMatch m : matches) {
                if (!m.isFinished() && !m.isBye()
                        && (m.getPlayerANickname() != null || m.getPlayerA() != null)
                        && (m.getPlayerBNickname() != null || m.getPlayerB() != null)) {
                    return m;
                }
            }
        }
        return null;
    }

    private String getRoundNameByNumber(int roundNumber, Tournament tournament) {
        List<TournamentRound> rounds = tournamentRoundRepository
                .findByTournament_IdOrderByRoundNumberAsc(tournament.getId());
        for (TournamentRound r : rounds) {
            if (r.getRoundNumber() == roundNumber) {
                return r.getRoundName() != null ? r.getRoundName() : "Rodada " + roundNumber;
            }
        }
        return null;
    }

    @Transactional(readOnly = true)
    public String narrateEvent(UUID matchId, UUID eventId) {
        MatchEvent event = matchEventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Evento não encontrado"));

        Match match = event.getMatch();
        String playerNick = event.getPlayer() != null ? event.getPlayer().getNickname() : "Alguém";

        return switch (event.getEventType()) {
            case BALL_POCKETED -> gerarNarracaoBola(playerNick, event.getBallNumber());
            case FOUL -> gerarNarracaoFalta(playerNick);
            case PENALTY -> gerarNarracaoPenalidade(playerNick, event.getPenaltyType(), event.getPenaltyValue());
            case PREGO -> gerarNarracaoPrego(playerNick, event.getBallNumber());
            case TIMEOUT -> playerNick + " pediu tempo técnico.";
            case FINISH -> gerarNarracaoFinal(match);
        };
    }

    /**
     * Gera narração completa do estado atual da partida.
     */
    @Transactional(readOnly = true)
    public Map<String, Object> narrateMatchState(UUID matchId) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new IllegalArgumentException("Partida não encontrada"));

        List<MatchEvent> events = matchEventRepository.findByMatch_IdOrderByCreatedAtAscIdAsc(matchId);

        Map<String, Object> state = new HashMap<>();
        state.put("matchId", matchId);
        state.put("player1", match.getPlayer1().getNickname());
        state.put("player2", match.getPlayer2().getNickname());
        state.put("mode", match.getMode().name());

        if (match.isFinished()) {
            state.put("status", "FINALIZADA");
            state.put("winner", match.getWinner() != null ? match.getWinner().getNickname() : "Empate");
            state.put("scores", match.getScores());
            state.put("narration", gerarNarracaoFinal(match));
        } else {
            String lastEventNarration = events.isEmpty() ? null : narrateEvent(matchId, events.get(events.size() - 1).getId());
            state.put("status", "EM_ANDAMENTO");
            state.put("events", events.size());
            state.put("lastEvent", lastEventNarration);
            state.put("narration", lastEventNarration != null
                ? lastEventNarration
                : "Partida em andamento entre " + match.getPlayer1().getNickname() + " e " + match.getPlayer2().getNickname() + ".");
        }

        return state;
    }

    private String gerarNarracaoBola(String player, Integer ballNumber) {
        String[] frases = {
            "%s encaçapa a bola %d com maestria!",
            "Bola %d! %s mostra toda sua técnica!",
            "Precisão cirúrgica de %s! Bola %d pra dentro!",
            "%s manda a bola %d direto ao fundo da rede!",
            "Que jogada! %s coloca a bola %d com categoria!"
        };
        String frase = frases[(int) (Math.random() * frases.length)];
        return String.format(frase, player, ballNumber != null ? ballNumber : 0);
    }

    private String gerarNarracaoFalta(String player) {
        String[] frases = {
            "Falta cometida por %s!",
            "%s errou o lance e cometeu falta.",
            "Que pena! %s cometeu uma falta.",
            "Falta! %s não conseguiu executar o lance corretamente.",
            "%s é punido com falta!"
        };
        String frase = frases[(int) (Math.random() * frases.length)];
        return String.format(frase, player);
    }

    private String gerarNarracaoPenalidade(String player, MatchEvent.PenaltyType type, Integer value) {
        if (type == MatchEvent.PenaltyType.DIRETA) {
            return String.format("Penalidade DIRETA para %s! +%d pontos de penalidade. Regra Jales-SP!", player, value != null ? value : 2);
        } else {
            return String.format("Penalidade INDIRETA para %s! +%d ponto(s) de penalidade.", player, value != null ? value : 1);
        }
    }

    private String gerarNarracaoPrego(String player, Integer ballNumber) {
        String[] frases = {
            "Ares informa: os pregos fizeram diferença nesta partida.",
            "Ares informa: excelente jogo estratégico. Nem toda vitória vem apenas das caçapas.",
            "Ares informa: o vencedor soube usar a mesa inteira a seu favor.",
            "PREGO! %s cravou a bola %d! Impressionante!",
            "%s deu um prego na bola %d! Que jogada!",
        };
        String frase = frases[(int) (Math.random() * frases.length)];
        if (frase.contains("%s")) {
            return String.format(frase, player, ballNumber != null ? ballNumber : 0);
        }
        return frase;
    }

    private String gerarNarracaoFinal(Match match) {
        if (match.getWinner() == null) {
            String[] empateFrases = {
                "Ares informa: partida encerrada em empate entre %s e %s. Placar: %s. O importante é participar... mas ganhar é melhor.",
                "Ares informa: empate registrado entre %s e %s. Placar: %s. Ninguém perdeu, ninguém ganhou, a diversão continua!",
            };
            String frase = empateFrases[(int) (Math.random() * empateFrases.length)];
            return String.format(frase, match.getPlayer1().getNickname(), match.getPlayer2().getNickname(), match.getScores());
        }

        String winner = match.getWinner().getNickname();
        String loser = getLoserNickname(match);
        String scores = match.getScores();

        // Parse score to check margin
        String[] scoreParts = scores != null ? scores.split("x") : new String[]{"0", "0"};
        int s1 = 0, s2 = 0;
        try { s1 = Integer.parseInt(scoreParts[0]); s2 = Integer.parseInt(scoreParts[1]); } catch (Exception e) {}
        int winnerScore = Math.max(s1, s2);
        int loserScore = Math.min(s1, s2);
        int margin = winnerScore - loserScore;

        // Blowout (lavada)
        if (loserScore == 0 || margin >= 5) {
            String[] lavadaFrases = {
                "Ares informa: vitória dominante. %s venceu %s por %s. As bolas mal tiveram tempo de entender o que aconteceu.",
                "Ares informa: partida encerrada. %s venceu %s por %s. Hoje teve mais tacada certa do que conversa.",
                "Ares informa: resultado confirmado. %s venceu %s por %s. A mesa testemunhou uma apresentação de respeito.",
                "Ares informa: vitória registrada. %s venceu %s por %s. A física funcionou perfeitamente para um dos jogadores.",
            };
            return String.format(lavadaFrases[(int) (Math.random() * lavadaFrases.length)], winner, loser, scores);
        }

        // Close game (diferença pequena)
        if (margin <= 2) {
            String[] apertadoFrases = {
                "Ares informa: partida encerrada. %s venceu %s por %s. Hoje as caçapas tinham um favorito.",
                "Ares informa: fim de jogo. %s venceu %s por %s. Alguém acertou tudo, alguém vai pedir revanche.",
                "Ares informa: partida encerrada. %s venceu %s por %s. As bolas já sabiam quem ia ganhar.",
                "Ares informa: já estou sentindo cheiro de revanche entre %s e %s.",
                "Ares informa: essa história ainda não terminou entre %s e %s.",
                "Ares informa: a próxima partida entre %s e %s promete.",
                "Ares informa: o derrotado já está calculando onde errou contra %s.",
            };
            // Mix of winner-specific and match-specific phrases
            String frase = apertadoFrases[(int) (Math.random() * apertadoFrases.length)];
            if (frase.contains("%s venceu")) {
                return String.format(frase, winner, loser, scores);
            }
            return String.format(frase, loser, winner);
        }

        // Normal victory
        String[] vitoriaFrases = {
            "Ares informa: partida encerrada. %s venceu %s por %s. O taco trabalhou horas extras nesta partida.",
            "Ares informa: vitória confirmada. %s venceu %s por %s. A mesa colaborou bastante hoje.",
            "Ares informa: partida encerrada. %s venceu %s por %s. O vencedor pode sorrir. O perdedor pode pedir outra partida.",
            "Ares informa: resultado confirmado. %s venceu %s por %s. Hoje a sorte e a pontaria trabalharam juntas.",
            "Ares informa: fim de jogo. %s venceu %s por %s. Algumas bolas entraram por habilidade, outras por amizade.",
            "Ares informa: vitória registrada. %s venceu %s por %s. O taco do vencedor está aceitando elogios.",
            "Ares informa: partida finalizada. %s venceu %s por %s. O vencedor ganhou pontos. O perdedor ganhou experiência.",
        };
        return String.format(vitoriaFrases[(int) (Math.random() * vitoriaFrases.length)], winner, loser, scores);
    }

    /**
     * Helper method to get loser nickname
     */
    private String getLoserNickname(Match match) {
        if (match.getWinner() == null) return "";
        return match.getPlayer1().getId().equals(match.getWinner().getId())
                ? match.getPlayer2().getNickname()
                : match.getPlayer1().getNickname();
    }
}
