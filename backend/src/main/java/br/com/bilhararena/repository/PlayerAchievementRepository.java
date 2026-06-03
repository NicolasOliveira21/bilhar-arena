package br.com.bilhararena.repository;

import br.com.bilhararena.model.PlayerAchievement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PlayerAchievementRepository extends JpaRepository<PlayerAchievement, UUID> {
    List<PlayerAchievement> findByPlayer_Id(UUID playerId);
    boolean existsByPlayer_IdAndAchievement_Id(UUID playerId, UUID achievementId);
}
