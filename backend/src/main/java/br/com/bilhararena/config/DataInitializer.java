package br.com.bilhararena.config;

import br.com.bilhararena.model.Ruleset;
import br.com.bilhararena.repository.RulesetRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final RulesetRepository rulesetRepository;

    public DataInitializer(RulesetRepository rulesetRepository) {
        this.rulesetRepository = rulesetRepository;
    }

    @Override
    public void run(String... args) {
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
}
