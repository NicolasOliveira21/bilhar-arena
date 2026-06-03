package br.com.bilhararena.repository;

import br.com.bilhararena.model.Match;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MatchRepository extends JpaRepository<Match, UUID> {
    List<Match> findByPlayer1_IdOrPlayer2_IdOrderByStartedAtDesc(UUID player1Id, UUID player2Id);
    List<Match> findByFinishedTrueOrderByFinishedAtDesc();
    List<Match> findByFinishedFalseOrderByStartedAtDesc();
}
