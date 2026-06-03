-- Bilhar Arena - Dev data initialization (H2)
-- Tables are auto-created by JPA (ddl-auto=update)

-- Default rulesets
INSERT INTO rulesets (id, name, type, config, description) VALUES
('a0000000-0000-0000-0000-000000000001', 'Par/Ímpar Jales-SP', 'PAR_IMPAR',
 '{"jogadores":2,"ultimaBola":1,"bolasPorJogador":7,"sequenciaObrigatoria":false,"grupoPar":[2,4,6,8,10,12,14],"grupoImpar":[3,5,7,9,11,13,15],"faltas":{"diretaBolaAdversario":{"penalidade":2,"descricao":"Branca toca primeiro na bola adversaria"},"indiretaTabela":{"penalidade":1,"descricao":"Branca toca tabela primeiro, depois bola adversaria"},"brancaForaMesa":{"penalidade":1,"descricao":"Bola branca sai da mesa"},"coloridaForaMesa":{"penalidade":1,"descricao":"Bola colorida sai da mesa"}},"ganhoDeBolas":"ORDEM_CRESCENTE","pregoRegistrado":true}',
 'Modalidade tradicional de Jales-SP: Pares vs Impares, bola 1 final'),
('a0000000-0000-0000-0000-000000000002', '3 Bolas', 'TRES_BOLAS',
 '{"jogadores":2,"bolasLivres":true,"ganhaQuemDerrubarUltima":true,"perdeVez":["BRANCA_ENCAÇAPADA","SEM_CONTATO"],"faltas":{}}',
 'Modalidade com 3 bolas livres, sem dono'),
('a0000000-0000-0000-0000-000000000003', 'Tampinhas Secretas', 'TAMPINHAS_SECRETAS',
 '{"jogadoresMax":5,"bolasPorJogador":3,"totalBolas":15,"distribuicaoSecreta":true,"pagamentoConfiguravel":true,"perdeVez":["BRANCA_ENCAÇAPADA","SEM_CONTATO"]}',
 'Cada jogador recebe 3 numeros secretos, ultimo a ter todas as bolas derrubadas perde');
