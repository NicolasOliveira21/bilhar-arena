package br.com.bilhararena.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class MatchResponse {

    private UUID id;
    private String mode;
    private UUID rulesetId;
    private String rulesetName;
    private UUID player1Id;
    private String player1Nickname;
    private UUID player2Id;
    private String player2Nickname;
    private UUID winnerId;
    private String winnerNickname;
    private String scores;
    private Integer fouls;
    private Long duration;
    private LocalDateTime startedAt;
    private LocalDateTime finishedAt;
    private boolean finished;
    private UUID currentPlayerId;
    private String currentPlayerNickname;
    private List<MatchEventDTO> events;

    // Getters and Setters
    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }

    public UUID getRulesetId() { return rulesetId; }
    public void setRulesetId(UUID rulesetId) { this.rulesetId = rulesetId; }

    public String getRulesetName() { return rulesetName; }
    public void setRulesetName(String rulesetName) { this.rulesetName = rulesetName; }

    public UUID getPlayer1Id() { return player1Id; }
    public void setPlayer1Id(UUID player1Id) { this.player1Id = player1Id; }

    public String getPlayer1Nickname() { return player1Nickname; }
    public void setPlayer1Nickname(String player1Nickname) { this.player1Nickname = player1Nickname; }

    public UUID getPlayer2Id() { return player2Id; }
    public void setPlayer2Id(UUID player2Id) { this.player2Id = player2Id; }

    public String getPlayer2Nickname() { return player2Nickname; }
    public void setPlayer2Nickname(String player2Nickname) { this.player2Nickname = player2Nickname; }

    public UUID getWinnerId() { return winnerId; }
    public void setWinnerId(UUID winnerId) { this.winnerId = winnerId; }

    public String getWinnerNickname() { return winnerNickname; }
    public void setWinnerNickname(String winnerNickname) { this.winnerNickname = winnerNickname; }

    public String getScores() { return scores; }
    public void setScores(String scores) { this.scores = scores; }

    public Integer getFouls() { return fouls; }
    public void setFouls(Integer fouls) { this.fouls = fouls; }

    public Long getDuration() { return duration; }
    public void setDuration(Long duration) { this.duration = duration; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getFinishedAt() { return finishedAt; }
    public void setFinishedAt(LocalDateTime finishedAt) { this.finishedAt = finishedAt; }

    public boolean isFinished() { return finished; }
    public void setFinished(boolean finished) { this.finished = finished; }

    public UUID getCurrentPlayerId() { return currentPlayerId; }
    public void setCurrentPlayerId(UUID currentPlayerId) { this.currentPlayerId = currentPlayerId; }

    public String getCurrentPlayerNickname() { return currentPlayerNickname; }
    public void setCurrentPlayerNickname(String currentPlayerNickname) { this.currentPlayerNickname = currentPlayerNickname; }

    public List<MatchEventDTO> getEvents() { return events; }
    public void setEvents(List<MatchEventDTO> events) { this.events = events; }

    // Inner DTO for events
    public static class MatchEventDTO {
        private UUID id;
        private String eventType;
        private UUID playerId;
        private String playerNickname;
        private Integer ballNumber;
        private String penaltyType;
        private Integer penaltyValue;
        private String description;

        public UUID getId() { return id; }
        public void setId(UUID id) { this.id = id; }

        public String getEventType() { return eventType; }
        public void setEventType(String eventType) { this.eventType = eventType; }

        public UUID getPlayerId() { return playerId; }
        public void setPlayerId(UUID playerId) { this.playerId = playerId; }

        public String getPlayerNickname() { return playerNickname; }
        public void setPlayerNickname(String playerNickname) { this.playerNickname = playerNickname; }

        public Integer getBallNumber() { return ballNumber; }
        public void setBallNumber(Integer ballNumber) { this.ballNumber = ballNumber; }

        public String getPenaltyType() { return penaltyType; }
        public void setPenaltyType(String penaltyType) { this.penaltyType = penaltyType; }

        public Integer getPenaltyValue() { return penaltyValue; }
        public void setPenaltyValue(Integer penaltyValue) { this.penaltyValue = penaltyValue; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }
}
