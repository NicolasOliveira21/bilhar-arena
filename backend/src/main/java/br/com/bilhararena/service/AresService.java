package br.com.bilhararena.service;

import br.com.bilhararena.model.*;
import br.com.bilhararena.repository.MatchEventRepository;
import br.com.bilhararena.repository.MatchRepository;
import br.com.bilhararena.repository.TournamentMatchRepository;
import br.com.bilhararena.repository.TournamentRepository;
import br.com.bilhararena.repository.PlayerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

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

    public AresService(MatchRepository matchRepository,
                       MatchEventRepository matchEventRepository,
                       PlayerRepository playerRepository,
                       TournamentRepository tournamentRepository,
                       TournamentMatchRepository tournamentMatchRepository) {
        this.matchRepository = matchRepository;
        this.matchEventRepository = matchEventRepository;
        this.playerRepository = playerRepository;
        this.tournamentRepository = tournamentRepository;
        this.tournamentMatchRepository = tournamentMatchRepository;
    }

    /**
     * Gera narração para um evento específico em uma partida.
     */
    @Transactional(readOnly = true)
    public Map<String, Object> narrateTournament(UUID tournamentId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new IllegalArgumentException("Torneio não encontrado"));

        List<TournamentMatch> matches = tournamentMatchRepository
                .findByRound_Tournament_IdOrderByMatchOrderAsc(tournamentId);

        Map<String, Object> response = new HashMap<>();
        response.put("tournamentName", tournament.getName());
        response.put("status", tournament.getStatus().name());

        long finished = matches.stream().filter(TournamentMatch::isFinished).count();
        long total = matches.size();
        response.put("matchesFinished", finished);
        response.put("matchesTotal", total);

        matches.stream()
                .filter(m -> m.getWinner() != null && m.getNextMatchId() == null)
                .findFirst()
                .ifPresent(champ -> response.put("champion",
                        champ.getWinner() != null ? champ.getWinner().getNickname() : null));

        String narration;
        String champ = (String) response.get("champion");
        if (finished == total && total > 0) {
            narration = champ != null
                ? "Ares informa: o torneio " + tournament.getName() + " terminou! " + champ + " é o grande campeão!"
                : "Ares informa: o torneio " + tournament.getName() + " foi finalizado.";
        } else if (finished == 0) {
            narration = "Ares informa: o torneio " + tournament.getName() + " está prestes a começar. " + total + " partidas serão disputadas.";
        } else {
            String nextMatch = matches.stream()
                .filter(m -> !m.isFinished())
                .findFirst()
                .map(m -> {
                    String a = m.getPlayerA() != null ? m.getPlayerA().getNickname() :
                              m.getPlayerANickname() != null ? m.getPlayerANickname() : "---";
                    String b = m.getPlayerB() != null ? m.getPlayerB().getNickname() :
                              m.getPlayerBNickname() != null ? m.getPlayerBNickname() : "---";
                    return a + " vs " + b;
                })
                .orElse("aguardando definição");
            narration = "Ares informa: " + finished + " de " + total + " partidas concluídas. Próxima partida: " + nextMatch + ".";
        }
        response.put("narration", narration);
        return response;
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

        List<MatchEvent> events = matchEventRepository.findByMatch_IdOrderByCreatedAtAsc(matchId);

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
