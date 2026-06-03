package br.com.bilhararena.repository;

import br.com.bilhararena.model.TournamentMatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TournamentMatchRepository extends JpaRepository<TournamentMatch, UUID> {
    List<TournamentMatch> findByRound_IdOrderByMatchOrderAsc(UUID roundId);
    List<TournamentMatch> findByRound_Tournament_IdOrderByMatchOrderAsc(UUID tournamentId);
    void deleteByRound_Tournament_Id(UUID tournamentId);
}
