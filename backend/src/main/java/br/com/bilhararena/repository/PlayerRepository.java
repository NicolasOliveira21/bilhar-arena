package br.com.bilhararena.repository;

import br.com.bilhararena.model.Player;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface PlayerRepository extends JpaRepository<Player, UUID> {
    Optional<Player> findByUser_Id(UUID userId);
    Optional<Player> findByNickname(String nickname);
    boolean existsByNickname(String nickname);
}
