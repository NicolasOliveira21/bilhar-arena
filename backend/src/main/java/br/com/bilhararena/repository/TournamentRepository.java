package br.com.bilhararena.repository;

import br.com.bilhararena.model.Tournament;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TournamentRepository extends JpaRepository<Tournament, UUID> {
    List<Tournament> findByStatusOrderByCreatedAtDesc(Tournament.TournamentStatus status);
}
