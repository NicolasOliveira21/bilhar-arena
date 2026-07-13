package br.com.bilhararena.repository;

import br.com.bilhararena.model.Sponsor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface SponsorRepository extends JpaRepository<Sponsor, UUID> {
    List<Sponsor> findByEnabledTrueOrderByDisplayOrderAsc();
    List<Sponsor> findAllByOrderByDisplayOrderAsc();
}
