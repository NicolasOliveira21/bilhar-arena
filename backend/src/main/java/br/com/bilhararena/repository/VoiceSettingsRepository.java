package br.com.bilhararena.repository;

import br.com.bilhararena.model.VoiceSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface VoiceSettingsRepository extends JpaRepository<VoiceSettings, UUID> {
    Optional<VoiceSettings> findByPlayer_Id(UUID playerId);
}
