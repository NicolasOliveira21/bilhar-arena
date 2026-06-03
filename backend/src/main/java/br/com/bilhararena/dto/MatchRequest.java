package br.com.bilhararena.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public class MatchRequest {

    @NotNull
    private String mode;

    private UUID rulesetId;

    @NotNull
    private UUID player1Id;

    @NotNull
    private UUID player2Id;

    private Integer player1Score;
    private Integer player2Score;

    // Getters and Setters
    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }

    public UUID getRulesetId() { return rulesetId; }
    public void setRulesetId(UUID rulesetId) { this.rulesetId = rulesetId; }

    public UUID getPlayer1Id() { return player1Id; }
    public void setPlayer1Id(UUID player1Id) { this.player1Id = player1Id; }

    public UUID getPlayer2Id() { return player2Id; }
    public void setPlayer2Id(UUID player2Id) { this.player2Id = player2Id; }

    public Integer getPlayer1Score() { return player1Score; }
    public void setPlayer1Score(Integer player1Score) { this.player1Score = player1Score; }

    public Integer getPlayer2Score() { return player2Score; }
    public void setPlayer2Score(Integer player2Score) { this.player2Score = player2Score; }
}
