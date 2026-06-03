package br.com.bilhararena.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "voice_settings")
public class VoiceSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id", nullable = false, unique = true)
    private Player player;

    @Column(nullable = false)
    private boolean enabled = false;

    @Column(nullable = false)
    private double speed = 1.0;

    @Column(nullable = false)
    private double pitch = 1.0;

    @Column(length = 20)
    private String voice = "default";

    @Column(name = "narrate_balls")
    private boolean narrateBalls = true;

    @Column(name = "narrate_fouls")
    private boolean narrateFouls = true;

    @Column(name = "narrate_pregos")
    private boolean narratePregos = true;

    @Column(name = "narrate_results")
    private boolean narrateResults = true;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        updatedAt = LocalDateTime.now();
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

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }

    public double getSpeed() { return speed; }
    public void setSpeed(double speed) { this.speed = speed; }

    public double getPitch() { return pitch; }
    public void setPitch(double pitch) { this.pitch = pitch; }

    public String getVoice() { return voice; }
    public void setVoice(String voice) { this.voice = voice; }

    public boolean isNarrateBalls() { return narrateBalls; }
    public void setNarrateBalls(boolean narrateBalls) { this.narrateBalls = narrateBalls; }

    public boolean isNarrateFouls() { return narrateFouls; }
    public void setNarrateFouls(boolean narrateFouls) { this.narrateFouls = narrateFouls; }

    public boolean isNarratePregos() { return narratePregos; }
    public void setNarratePregos(boolean narratePregos) { this.narratePregos = narratePregos; }

    public boolean isNarrateResults() { return narrateResults; }
    public void setNarrateResults(boolean narrateResults) { this.narrateResults = narrateResults; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
