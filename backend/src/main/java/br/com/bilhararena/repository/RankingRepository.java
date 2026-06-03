package br.com.bilhararena.repository;

import br.com.bilhararena.model.Ranking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RankingRepository extends JpaRepository<Ranking, UUID> {
    Optional<Ranking> findByPlayer_IdAndRankingType(UUID playerId, Ranking.RankingType rankingType);
    List<Ranking> findByRankingTypeOrderByPointsDesc(Ranking.RankingType rankingType);
    boolean existsByPlayer_IdAndRankingType(UUID playerId, Ranking.RankingType rankingType);
}
