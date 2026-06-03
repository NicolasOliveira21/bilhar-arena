package br.com.bilhararena.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "tournament_matches")
public class TournamentMatch {

    @Id
    private UUID id;

    @PrePersist
    public void onPrePersist() {
        if (this.id == null) {
            this.id = UUID.randomUUID();
        }
        this.createdAt = LocalDateTime.now();
    }

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "round_id", nullable = false)
    private TournamentRound round;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_a_id")
    private Player playerA;

    @Column(name = "player_a_nickname")
    private String playerANickname;

    @Column(name = "player_a_city")
    private String playerACity;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_b_id")
    private Player playerB;

    @Column(name = "player_b_nickname")
    private String playerBNickname;

    @Column(name = "player_b_city")
    private String playerBCity;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "winner_id")
    private Player winner;

    @Column(name = "winner_nickname")
    private String winnerNickname;

    @Column(name = "player_a_score")
    private String playerAScore;

    @Column(name = "player_b_score")
    private String playerBScore;

    @Column(name = "match_order")
    private Integer matchOrder;

    @Column(name = "next_match_id")
    private UUID nextMatchId;

    @Column(name = "next_match_position")
    private String nextMatchPosition; // A or B (which slot in the next match)

    @Column(name = "is_bye")
    private boolean isBye = false;

    @Column(nullable = false)
    private boolean finished = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Column(name = "finished_at")
    private LocalDateTime finishedAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public TournamentRound getRound() { return round; }
    public void setRound(TournamentRound round) { this.round = round; }

    public Player getPlayerA() { return playerA; }
    public void setPlayerA(Player playerA) { this.playerA = playerA; }

    public String getPlayerANickname() { return playerANickname; }
    public void setPlayerANickname(String playerANickname) { this.playerANickname = playerANickname; }

    public String getPlayerACity() { return playerACity; }
    public void setPlayerACity(String playerACity) { this.playerACity = playerACity; }

    public Player getPlayerB() { return playerB; }
    public void setPlayerB(Player playerB) { this.playerB = playerB; }

    public String getPlayerBNickname() { return playerBNickname; }
    public void setPlayerBNickname(String playerBNickname) { this.playerBNickname = playerBNickname; }

    public String getPlayerBCity() { return playerBCity; }
    public void setPlayerBCity(String playerBCity) { this.playerBCity = playerBCity; }

    public Player getWinner() { return winner; }
    public void setWinner(Player winner) { this.winner = winner; }

    public String getWinnerNickname() { return winnerNickname; }
    public void setWinnerNickname(String winnerNickname) { this.winnerNickname = winnerNickname; }

    public String getPlayerAScore() { return playerAScore; }
    public void setPlayerAScore(String playerAScore) { this.playerAScore = playerAScore; }

    public String getPlayerBScore() { return playerBScore; }
    public void setPlayerBScore(String playerBScore) { this.playerBScore = playerBScore; }

    public Integer getMatchOrder() { return matchOrder; }
    public void setMatchOrder(Integer matchOrder) { this.matchOrder = matchOrder; }

    public UUID getNextMatchId() { return nextMatchId; }
    public void setNextMatchId(UUID nextMatchId) { this.nextMatchId = nextMatchId; }

    public String getNextMatchPosition() { return nextMatchPosition; }
    public void setNextMatchPosition(String nextMatchPosition) { this.nextMatchPosition = nextMatchPosition; }

    public boolean isBye() { return isBye; }
    public void setBye(boolean bye) { isBye = bye; }

    public boolean isFinished() { return finished; }
    public void setFinished(boolean finished) { this.finished = finished; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getFinishedAt() { return finishedAt; }
    public void setFinishedAt(LocalDateTime finishedAt) { this.finishedAt = finishedAt; }
}
