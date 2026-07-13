package br.com.bilhararena.service;

import br.com.bilhararena.model.MatchEvent;
import br.com.bilhararena.model.MatchEvent.EventType;
import br.com.bilhararena.model.MatchEvent.PenaltyType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
class MatchServiceTest {

    private MatchService matchService;

    @BeforeEach
    void setUp() {
        // Usamos o service real — aplicarPenalidade() é stateless, não precisa de mocks
        matchService = new MatchService(null, null, null, null, null, null, null);
    }

    // ─── aplicarPenalidade: PENALTY ───────────────────────────────────────

    @Test
    void penalidadeDireta_deveRetornarValor2() {
        MatchEvent event = new MatchEvent();
        event.setEventType(EventType.PENALTY);

        matchService.aplicarPenalidade(event, "DIRETA", null);

        assertEquals(PenaltyType.DIRETA, event.getPenaltyType());
        assertEquals(2, event.getPenaltyValue());
    }

    @Test
    void penalidadeIndireta_deveRetornarValor1() {
        MatchEvent event = new MatchEvent();
        event.setEventType(EventType.PENALTY);

        matchService.aplicarPenalidade(event, "INDIRETA", null);

        assertEquals(PenaltyType.INDIRETA, event.getPenaltyType());
        assertEquals(1, event.getPenaltyValue());
    }

    @Test
    void penalidadeTipoInvalido_deveLancarExcecao() {
        MatchEvent event = new MatchEvent();
        event.setEventType(EventType.PENALTY);

        assertThrows(IllegalArgumentException.class,
                () -> matchService.aplicarPenalidade(event, "INEXISTENTE", null));
    }

    @Test
    void penalidadeSemTipoComValorLiteral_deveUsarValorInformado() {
        MatchEvent event = new MatchEvent();
        event.setEventType(EventType.PENALTY);

        matchService.aplicarPenalidade(event, null, 5);

        assertNull(event.getPenaltyType());
        assertEquals(5, event.getPenaltyValue());
    }

    @Test
    void penalidadeSemTipoSemValor_deveManterPenaltyValueNull() {
        MatchEvent event = new MatchEvent();
        event.setEventType(EventType.PENALTY);

        matchService.aplicarPenalidade(event, null, null);

        assertNull(event.getPenaltyType());
        assertNull(event.getPenaltyValue());
    }

    // ─── aplicarPenalidade: não-PENALTY ──────────────────────────────────

    @Test
    void eventoNaoPenalty_deveIgnorarPenalidade() {
        MatchEvent event = new MatchEvent();
        event.setEventType(EventType.FOUL);
        event.setPenaltyValue(10);

        matchService.aplicarPenalidade(event, "DIRETA", 99);

        // Não deve alterar nada em evento não-PENALTY
        assertNull(event.getPenaltyType());
        assertEquals(10, event.getPenaltyValue());
    }

    @Test
    void ballPocketed_deveIgnorarPenalidade() {
        MatchEvent event = new MatchEvent();
        event.setEventType(EventType.BALL_POCKETED);

        matchService.aplicarPenalidade(event, "DIRETA", null);

        assertNull(event.getPenaltyType());
        assertNull(event.getPenaltyValue());
    }
}
