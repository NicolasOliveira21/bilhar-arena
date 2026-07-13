package br.com.bilhararena.config;

import br.com.bilhararena.model.DesignToken;
import br.com.bilhararena.model.Ruleset;
import br.com.bilhararena.repository.DesignTokenRepository;
import br.com.bilhararena.repository.RulesetRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final RulesetRepository rulesetRepository;
    private final DesignTokenRepository designTokenRepository;

    public DataInitializer(RulesetRepository rulesetRepository,
                           DesignTokenRepository designTokenRepository) {
        this.rulesetRepository = rulesetRepository;
        this.designTokenRepository = designTokenRepository;
    }

    @Override
    public void run(String... args) {
        seedRulesets();
        seedDesignTokens();
    }

    private void seedRulesets() {
        if (rulesetRepository.count() > 0) return;

        Ruleset jales = new Ruleset();
        jales.setName("Par/Ímpar Jales-SP");
        jales.setType("PAR_IMPAR");
        jales.setDescription("Modalidade tradicional de Jales-SP: Pares vs Impares, bola 1 final");
        jales.setConfig("{\"jogadores\":2,\"ultimaBola\":1,\"bolasPorJogador\":7,\"sequenciaObrigatoria\":false,\"grupoPar\":[2,4,6,8,10,12,14],\"grupoImpar\":[3,5,7,9,11,13,15],\"faltas\":{\"diretaBolaAdversario\":{\"penalidade\":2,\"descricao\":\"Branca toca primeiro na bola adversaria\"},\"indiretaTabela\":{\"penalidade\":1,\"descricao\":\"Branca toca tabela primeiro, depois bola adversaria\"},\"brancaForaMesa\":{\"penalidade\":1,\"descricao\":\"Bola branca sai da mesa\"},\"coloridaForaMesa\":{\"penalidade\":1,\"descricao\":\"Bola colorida sai da mesa\"}},\"ganhoDeBolas\":\"ORDEM_CRESCENTE\",\"pregoRegistrado\":true}");
        rulesetRepository.save(jales);

        Ruleset tresBolas = new Ruleset();
        tresBolas.setName("3 Bolas");
        tresBolas.setType("TRES_BOLAS");
        tresBolas.setDescription("Modalidade com 3 bolas livres, sem dono");
        tresBolas.setConfig("{\"jogadores\":2,\"bolasLivres\":true,\"ganhaQuemDerrubarUltima\":true,\"perdeVez\":[\"BRANCA_ENCAÇAPADA\",\"SEM_CONTATO\"],\"faltas\":{}}");
        rulesetRepository.save(tresBolas);

        Ruleset tampinhas = new Ruleset();
        tampinhas.setName("Tampinhas Secretas");
        tampinhas.setType("TAMPINHAS_SECRETAS");
        tampinhas.setDescription("Cada jogador recebe 3 numeros secretos, ultimo a ter todas as bolas derrubadas perde");
        tampinhas.setConfig("{\"jogadoresMax\":5,\"bolasPorJogador\":3,\"totalBolas\":15,\"distribuicaoSecreta\":true,\"pagamentoConfiguravel\":true,\"perdeVez\":[\"BRANCA_ENCAÇAPADA\",\"SEM_CONTATO\"]}");
        rulesetRepository.save(tampinhas);
    }

    private void seedDesignTokens() {
        if (designTokenRepository.count() > 0) return;

        // ─── Colors : Brand ───
        addToken("color", "primary-500", "#00ff95", "color", "brand");
        addToken("color", "primary-400", "#33ffaa", "color", "brand");
        addToken("color", "primary-600", "#00cc77", "color", "brand");

        // ─── Colors : Secondary ───
        addToken("color", "secondary-500", "#00d4ff", "color", "secondary");
        addToken("color", "secondary-400", "#33ddff", "color", "secondary");
        addToken("color", "secondary-600", "#00aacc", "color", "secondary");

        // ─── Colors : Accent ───
        addToken("color", "accent-purple", "#bf00ff", "color", "accent");
        addToken("color", "accent-orange", "#ff6b35", "color", "accent");
        addToken("color", "accent-gold", "#ffd700", "color", "accent");

        // ─── Colors : Semantic ───
        addToken("color", "danger", "#ff3860", "color", "semantic");
        addToken("color", "success", "#00ff95", "color", "semantic");
        addToken("color", "warning", "#ffd700", "color", "semantic");

        // ─── Colors : Surface ───
        addToken("color", "bg", "#0a0a0f", "color", "surface");
        addToken("color", "surface", "#0f0f1a", "color", "surface");
        addToken("color", "card", "#13131f", "color", "surface");
        addToken("color", "border", "#1e1e35", "color", "surface");

        // ─── Colors : Text ───
        addToken("color", "text", "#e8e8f0", "color", "text");
        addToken("color", "muted", "#5a5a7a", "color", "text");

        // ─── Spacing ───
        addToken("spacing", "xs", "4px", "spacing", "base");
        addToken("spacing", "sm", "8px", "spacing", "base");
        addToken("spacing", "md", "16px", "spacing", "base");
        addToken("spacing", "lg", "24px", "spacing", "base");
        addToken("spacing", "xl", "32px", "spacing", "base");
        addToken("spacing", "2xl", "48px", "spacing", "base");
        addToken("spacing", "3xl", "64px", "spacing", "base");

        // ─── Radius ───
        addToken("radius", "sm", "4px", "radius", "base");
        addToken("radius", "md", "8px", "radius", "base");
        addToken("radius", "lg", "12px", "radius", "base");
        addToken("radius", "xl", "16px", "radius", "base");
        addToken("radius", "full", "9999px", "radius", "base");

        // ─── Typography ───
        addToken("typography", "font-title", "'Orbitron', sans-serif", "typography", "font-family");
        addToken("typography", "font-body", "'Rajdhani', sans-serif", "typography", "font-family");
        addToken("typography", "font-mono", "'JetBrains Mono', monospace", "typography", "font-family");
        addToken("typography", "text-xs", "0.75rem", "typography", "font-size");
        addToken("typography", "text-sm", "0.875rem", "typography", "font-size");
        addToken("typography", "text-base", "1rem", "typography", "font-size");
        addToken("typography", "text-lg", "1.125rem", "typography", "font-size");
        addToken("typography", "text-xl", "1.25rem", "typography", "font-size");
        addToken("typography", "text-2xl", "1.5rem", "typography", "font-size");
        addToken("typography", "text-3xl", "1.875rem", "typography", "font-size");

        // ─── Shadow ───
        addToken("shadow", "neon", "0 0 10px rgba(0,255,149,0.3), 0 0 20px rgba(0,255,149,0.1)", "shadow", "glow");
        addToken("shadow", "neon2", "0 0 10px rgba(0,212,255,0.3), 0 0 20px rgba(0,212,255,0.1)", "shadow", "glow");
        addToken("shadow", "neon3", "0 0 10px rgba(191,0,255,0.3), 0 0 20px rgba(191,0,255,0.1)", "shadow", "glow");
        addToken("shadow", "neon4", "0 0 10px rgba(255,107,53,0.3), 0 0 20px rgba(255,107,53,0.1)", "shadow", "glow");
        addToken("shadow", "danger", "0 0 20px rgba(255,56,96,0.1)", "shadow", "glow");

        // ─── Opacity ───
        addToken("opacity", "glass-bg", "0.7", "opacity", "glass");
        addToken("opacity", "glass-border", "0.6", "opacity", "glass");
        addToken("opacity", "disabled", "0.5", "opacity", "state");

        // ─── Duration ───
        addToken("duration", "fast", "150ms", "duration", "transition");
        addToken("duration", "base", "200ms", "duration", "transition");
        addToken("duration", "slow", "300ms", "duration", "transition");
        addToken("duration", "toast", "6000ms", "duration", "transition");
    }

    private void addToken(String namespace, String key, String value, String type, String group) {
        DesignToken token = new DesignToken();
        token.setNamespace(namespace);
        token.setKey(key);
        token.setValue(value);
        token.setType(type);
        token.setGroupName(group);
        designTokenRepository.save(token);
    }
}
