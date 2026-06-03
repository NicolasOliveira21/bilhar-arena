package br.com.bilhararena.repository;

import br.com.bilhararena.model.Ruleset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface RulesetRepository extends JpaRepository<Ruleset, UUID> {
}
