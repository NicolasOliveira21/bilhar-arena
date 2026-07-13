package br.com.bilhararena.service;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
public class RealtimeService {

    private final SimpMessagingTemplate messagingTemplate;

    public RealtimeService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void broadcastTournamentUpdate(UUID tournamentId, Map<String, Object> data) {
        messagingTemplate.convertAndSend("/topic/tournament/" + tournamentId, data);
    }

    public void notifyTournamentChange(UUID tournamentId, String eventType) {
        Map<String, Object> message = Map.of(
                "type", eventType,
                "tournamentId", tournamentId.toString(),
                "timestamp", System.currentTimeMillis()
        );
        messagingTemplate.convertAndSend("/topic/tournament/" + tournamentId, message);
    }
}
