package br.com.bilhararena.controller;

import br.com.bilhararena.model.PlayerAchievement;
import br.com.bilhararena.model.Statistic;
import br.com.bilhararena.repository.PlayerAchievementRepository;
import br.com.bilhararena.repository.StatisticRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class StatsController {

    private final StatisticRepository statisticRepository;
    private final PlayerAchievementRepository playerAchievementRepository;

    public StatsController(StatisticRepository statisticRepository,
                           PlayerAchievementRepository playerAchievementRepository) {
        this.statisticRepository = statisticRepository;
        this.playerAchievementRepository = playerAchievementRepository;
    }

    @GetMapping("/players/{playerId}/stats")
    public ResponseEntity<?> getPlayerStats(@PathVariable UUID playerId) {
        Statistic stats = statisticRepository.findByPlayer_Id(playerId).orElse(null);

        Map<String, Object> response = new HashMap<>();
        if (stats != null) {
            response.put("avgDuration", stats.getAvgDuration());
            response.put("fastestWin", stats.getFastestWin());
            response.put("longestMatch", stats.getLongestMatch());
            response.put("totalBalls", stats.getTotalBalls());
            response.put("totalFouls", stats.getTotalFouls());
            response.put("pregos", stats.getPregos());
            response.put("totalMatches", stats.getTotalMatches());
        } else {
            response.put("avgDuration", 0);
            response.put("fastestWin", 0);
            response.put("longestMatch", 0);
            response.put("totalBalls", 0);
            response.put("totalFouls", 0);
            response.put("pregos", 0);
            response.put("totalMatches", 0);
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/players/{playerId}/achievements")
    public ResponseEntity<List<PlayerAchievement>> getPlayerAchievements(
            @PathVariable UUID playerId) {
        return ResponseEntity.ok(
                playerAchievementRepository.findByPlayer_Id(playerId));
    }
}
