package br.com.bilhararena.service;

import br.com.bilhararena.model.Sponsor;
import br.com.bilhararena.repository.SponsorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class SponsorService {

    private final SponsorRepository sponsorRepository;

    public SponsorService(SponsorRepository sponsorRepository) {
        this.sponsorRepository = sponsorRepository;
    }

    @Transactional(readOnly = true)
    public List<Sponsor> findAll() {
        return sponsorRepository.findAllByOrderByDisplayOrderAsc();
    }

    @Transactional(readOnly = true)
    public List<Sponsor> findEnabled() {
        return sponsorRepository.findByEnabledTrueOrderByDisplayOrderAsc();
    }

    @Transactional(readOnly = true)
    public Optional<Sponsor> findById(UUID id) {
        return sponsorRepository.findById(id);
    }

    @Transactional
    public Sponsor create(Sponsor sponsor) {
        return sponsorRepository.save(sponsor);
    }

    @Transactional
    public Sponsor update(UUID id, Sponsor updated) {
        Sponsor sponsor = sponsorRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Patrocinador não encontrado"));
        if (updated.getName() != null) sponsor.setName(updated.getName());
        if (updated.getLogo() != null) sponsor.setLogo(updated.getLogo());
        if (updated.getWebsite() != null) sponsor.setWebsite(updated.getWebsite());
        if (updated.getDisplayOrder() != null) sponsor.setDisplayOrder(updated.getDisplayOrder());
        sponsor.setEnabled(updated.isEnabled());
        return sponsorRepository.save(sponsor);
    }

    @Transactional
    public void delete(UUID id) {
        sponsorRepository.deleteById(id);
    }
}
