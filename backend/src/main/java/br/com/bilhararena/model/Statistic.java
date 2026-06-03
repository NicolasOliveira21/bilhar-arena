package br.com.bilhararena.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "statistics")
public class Statistic {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id", nullable = false, unique = true)
    private Player player;

    @Column(name = "avg_duration")
    private Double avgDuration;

    @Column(name = "fastest_win")
    private Long fastestWin;

    @Column(name = "longest_match")
    private Long longestMatch;

    @Column(name = "total_balls")
    private Integer totalBalls;

    @Column(name = "total_fouls")
    private Integer totalFouls;

    @Column
    private Integer pregos;

    @Column(name = "total_matches")
    private Integer totalMatches;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        updatedAt = LocalDateTime.now();
        if (totalBalls == null) totalBalls = 0;
        if (totalFouls == null) totalFouls = 0;
        if (pregos == null) pregos = 0;
        if (totalMatches == null) totalMatches = 0;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public Player getPlayer() { return player; }
    public void setPlayer(Player player) { this.player = player; }

    public Double getAvgDuration() { return avgDuration; }
    public void setAvgDuration(Double avgDuration) { this.avgDuration = avgDuration; }

    public Long getFastestWin() { return fastestWin; }
    public void setFastestWin(Long fastestWin) { this.fastestWin = fastestWin; }

    public Long getLongestMatch() { return longestMatch; }
    public void setLongestMatch(Long longestMatch) { this.longestMatch = longestMatch; }

    public Integer getTotalBalls() { return totalBalls; }
    public void setTotalBalls(Integer totalBalls) { this.totalBalls = totalBalls; }

    public Integer getTotalFouls() { return totalFouls; }
    public void setTotalFouls(Integer totalFouls) { this.totalFouls = totalFouls; }

    public Integer getPregos() { return pregos; }
    public void setPregos(Integer pregos) { this.pregos = pregos; }

    public Integer getTotalMatches() { return totalMatches; }
    public void setTotalMatches(Integer totalMatches) { this.totalMatches = totalMatches; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
