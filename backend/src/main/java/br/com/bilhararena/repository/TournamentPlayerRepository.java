package br.com.bilhararena.repository;

import br.com.bilhararena.model.TournamentPlayer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TournamentPlayerRepository extends JpaRepository<TournamentPlayer, UUID> {
    List<TournamentPlayer> findByTournament_Id(UUID tournamentId);
    long countByTournament_Id(UUID tournamentId);
    void deleteByTournament_Id(UUID tournamentId);
}
