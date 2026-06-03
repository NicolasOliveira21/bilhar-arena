package br.com.bilhararena.service;

import br.com.bilhararena.dto.RankingDTO;
import br.com.bilhararena.model.Ranking;
import br.com.bilhararena.repository.RankingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class RankingService {

    private final RankingRepository rankingRepository;

    public RankingService(RankingRepository rankingRepository) {
        this.rankingRepository = rankingRepository;
    }

    @Transactional(readOnly = true)
    public List<RankingDTO> getRanking(String rankingTypeStr) {
        Ranking.RankingType rankingType;
        try {
            rankingType = Ranking.RankingType.valueOf(rankingTypeStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            rankingType = Ranking.RankingType.GERAL;
        }

        List<Ranking> rankings = rankingRepository.findByRankingTypeOrderByPointsDesc(rankingType);
        AtomicInteger position = new AtomicInteger(1);

        return rankings.stream()
                .map(r -> {
                    RankingDTO dto = new RankingDTO();
                    dto.setPosition(position.getAndIncrement());
                    dto.setPlayerId(r.getPlayer().getId());
                    dto.setNickname(r.getPlayer().getNickname());
                    dto.setCity(r.getPlayer().getCity());
                    dto.setState(r.getPlayer().getState());
                    dto.setRankingType(r.getRankingType().name());
                    dto.setPoints(r.getPoints());
                    dto.setWins(r.getWins());
                    dto.setLosses(r.getLosses());
                    dto.setMatches(r.getWins() + r.getLosses());
                    dto.setStreaks(r.getStreaks());
                    return dto;
                })
                .collect(Collectors.toList());
    }

    public Optional<Ranking> findByPlayerIdAndType(UUID playerId, Ranking.RankingType type) {
        return rankingRepository.findByPlayer_IdAndRankingType(playerId, type);
    }
}
