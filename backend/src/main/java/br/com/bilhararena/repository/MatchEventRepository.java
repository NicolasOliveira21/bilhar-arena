package br.com.bilhararena.repository;

import br.com.bilhararena.model.MatchEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MatchEventRepository extends JpaRepository<MatchEvent, UUID> {
    List<MatchEvent> findByMatch_IdOrderByCreatedAtAscIdAsc(UUID matchId);
    List<MatchEvent> findByPlayer_Id(UUID playerId);
    List<MatchEvent> findByMatch_IdAndEventType(UUID matchId, MatchEvent.EventType eventType);
    List<MatchEvent> findByMatch_IdAndPlayer_Id(UUID matchId, UUID playerId);
}
