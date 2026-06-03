package br.com.bilhararena.repository;

import br.com.bilhararena.model.TournamentRound;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TournamentRoundRepository extends JpaRepository<TournamentRound, UUID> {
    List<TournamentRound> findByTournament_IdOrderByRoundNumberAsc(UUID tournamentId);
    void deleteByTournament_Id(UUID tournamentId);
}
