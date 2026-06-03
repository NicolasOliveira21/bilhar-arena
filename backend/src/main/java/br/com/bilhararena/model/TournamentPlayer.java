package br.com.bilhararena.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "tournament_players")
public class TournamentPlayer {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournament tournament;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id")
    private Player player;

    @Column(name = "temp_nickname")
    private String tempNickname;

    @Column(name = "temp_city")
    private String tempCity;

    @Column
    private Integer seed;

    @Column(nullable = false)
    private boolean eliminated = false;

    @Column(name = "final_position")
    private Integer finalPosition;

    @Column(name = "registered_at", updatable = false)
    private LocalDateTime registeredAt;

    @PrePersist
    protected void onCreate() {
        registeredAt = LocalDateTime.now();
    }

    // Getters and Setters
    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public Tournament getTournament() { return tournament; }
    public void setTournament(Tournament tournament) { this.tournament = tournament; }

    public Player getPlayer() { return player; }
    public void setPlayer(Player player) { this.player = player; }

    public String getTempNickname() { return tempNickname; }
    public void setTempNickname(String tempNickname) { this.tempNickname = tempNickname; }

    public String getTempCity() { return tempCity; }
    public void setTempCity(String tempCity) { this.tempCity = tempCity; }

    public Integer getSeed() { return seed; }
    public void setSeed(Integer seed) { this.seed = seed; }

    public boolean isEliminated() { return eliminated; }
    public void setEliminated(boolean eliminated) { this.eliminated = eliminated; }

    public Integer getFinalPosition() { return finalPosition; }
    public void setFinalPosition(Integer finalPosition) { this.finalPosition = finalPosition; }

    public LocalDateTime getRegisteredAt() { return registeredAt; }
}
