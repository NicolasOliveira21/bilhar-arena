package br.com.bilhararena.repository;

import br.com.bilhararena.model.Statistic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface StatisticRepository extends JpaRepository<Statistic, UUID> {
    Optional<Statistic> findByPlayer_Id(UUID playerId);
}
