package br.com.bilhararena.controller;

import br.com.bilhararena.dto.RankingDTO;
import br.com.bilhararena.service.RankingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rankings")
public class RankingController {

    private final RankingService rankingService;

    public RankingController(RankingService rankingService) {
        this.rankingService = rankingService;
    }

    @GetMapping
    public ResponseEntity<List<RankingDTO>> getRanking(
            @RequestParam(defaultValue = "GERAL") String type) {
        return ResponseEntity.ok(rankingService.getRanking(type));
    }
}
