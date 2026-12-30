// Conteúdo do Aulão: formações, posições, funções, aulas e dicionário.
// Coordenadas: x 0-100 (esquerda→direita de quem ataca), y 0-100 (nosso gol→gol deles).

// Snapshot do clube. "members" usa os mesmos nomes de campo da API da EA.
const CLUBE = { id: 2279185, nome: "mameiras", atualizado: "30/12/2026", campanha: { j: 124, v: 66, e: 11, d: 47, gp: 411, gc: 336 }, members: [
  {"name": "MM4uch", "gamesPlayed": 108, "goals": 119, "assists": 72, "passSuccessRate": 84, "ratingAve": 7.5, "tacklesMade": 77, "proName": "M4uch", "proPos": 25, "proOverall": 84, "manOfTheMatch": 25, "favoritePosition": "forward"},
  {"name": "jefcaarmo", "gamesPlayed": 87, "goals": 1, "assists": 12, "passSuccessRate": 80, "ratingAve": 7.4, "tacklesMade": 109, "proName": "J. Carmo", "proPos": 14, "proOverall": 78, "manOfTheMatch": 0, "favoritePosition": "midfielder"},
  {"name": "Agg_Andre", "gamesPlayed": 107, "goals": 35, "assists": 86, "passSuccessRate": 82, "ratingAve": 7.6, "tacklesMade": 138, "proName": "A. Gustavo", "proPos": 14, "proOverall": 86, "manOfTheMatch": 9, "favoritePosition": "midfielder"},
  {"name": "Pllinee", "gamesPlayed": 92, "goals": 7, "assists": 29, "passSuccessRate": 81, "ratingAve": 7.6, "tacklesMade": 182, "proName": "Saskilo", "proPos": 14, "proOverall": 85, "manOfTheMatch": 4, "favoritePosition": "midfielder"},
  {"name": "vncssena", "gamesPlayed": 95, "goals": 70, "assists": 50, "passSuccessRate": 76, "ratingAve": 7.1, "tacklesMade": 75, "proName": "VIni", "proPos": 25, "proOverall": 85, "manOfTheMatch": 5, "favoritePosition": "forward"},
  {"name": "theus_hernandes", "gamesPlayed": 95, "goals": 113, "assists": 64, "passSuccessRate": 80, "ratingAve": 7.7, "tacklesMade": 63, "proName": "Theus", "proPos": 25, "proOverall": 85, "manOfTheMatch": 15, "favoritePosition": "forward"},
  {"name": "mthZrib", "gamesPlayed": 97, "goals": 12, "assists": 7, "passSuccessRate": 70, "ratingAve": 7.3, "tacklesMade": 173, "proName": "mthz", "proPos": 5, "proOverall": 83, "manOfTheMatch": 1, "favoritePosition": "defender"},
  {"name": "guilacrZ_", "gamesPlayed": 74, "goals": 27, "assists": 28, "passSuccessRate": 78, "ratingAve": 7.0, "tacklesMade": 71, "proName": "G. Lacerda", "proPos": 25, "proOverall": 84, "manOfTheMatch": 1, "favoritePosition": "forward"},
  {"name": "JVAMartin11", "gamesPlayed": 35, "goals": 2, "assists": 1, "passSuccessRate": 82, "ratingAve": 6.5, "tacklesMade": 32, "proName": "L. Gomes", "proPos": 5, "proOverall": 79, "manOfTheMatch": 0, "favoritePosition": "defender"}
] };

const B4 = "LD 86 22,ZAG 63 17,ZAG 37 17,LE 14 22";
const B3 = "ZAG 74 18,ZAG 50 16,ZAG 26 18";
const B5 = "ADD 91 25,ZAG 71 18,ZAG 50 16,ZAG 29 18,ADE 9 25";

// nome | defensores | jogadores | o que é | ponto forte | cuidado
const FORMACOES = [
  ["4-4-2", B4+",MD 86 36,MC 62 33,MC 38 33,ME 14 36,ATA 61 49,ATA 39 49", "Duas linhas de quatro e uma dupla na frente. A mais fácil de entender.", "Todo mundo sabe quem marca. Defende bem sem precisar pensar muito.", "São só dois no meio. Contra três meias, falta gente."],
  ["4-4-2 Contenção", B4+",MD 86 38,VOL 61 29,VOL 39 29,ME 14 38,ATA 61 49,ATA 39 49", "O 4-4-2 com os dois do meio plantados na frente da zaga.", "Zaga muito protegida.", "A bola demora a chegar na dupla de ataque."],
  ["4-4-1-1", B4+",MD 86 36,MC 62 33,MC 38 33,ME 14 36,MEI 50 42,ATA 50 50", "Um 4-4-2 em que um atacante recua pra buscar jogo.", "O meia liga o meio com o ataque.", "O atacante fica sozinho se o meia não encosta."],
  ["4-2-3-1", B4+",VOL 62 28,VOL 38 28,MEI 74 40,MEI 50 41,MEI 26 40,ATA 50 50", "Dois volantes seguram e três meias por dentro servem o atacante.", "Muita opção de passe curto no meio.", "Sem ninguém aberto. O lateral precisa subir pra dar largura."],
  ["4-2-3-1 Aberto", B4+",VOL 62 28,VOL 38 28,MD 87 40,MEI 50 41,ME 13 40,ATA 50 50", "Igual ao 4-2-3-1, só que com os meias colados na linha lateral.", "Equilibrada: protege a zaga e ainda usa os lados.", "Se os meias não voltam, o lateral fica no dois contra um."],
  ["4-2-1-3", B4+",VOL 62 28,VOL 38 28,MEI 50 39,PD 85 47,ATA 50 50,PE 15 47", "Dois volantes, um meia e três atacantes. Uma das mais usadas no FC 27.", "Ataca com quatro sem abandonar a zaga.", "Pontas que não voltam deixam o lateral vendido."],
  ["4-2-2-2", B4+",VOL 62 28,VOL 38 28,MEI 78 40,MEI 22 40,ATA 61 50,ATA 39 50", "Um quadrado no meio com dois volantes e dois meias, mais uma dupla de ataque.", "Tabela rápida pelo centro.", "Os lados do campo ficam vazios."],
  ["4-2-4", B4+",MC 62 32,MC 38 32,PD 87 47,ATA 61 50,ATA 39 50,PE 13 47", "Quatro atacantes de uma vez. Coisa de quem precisa do gol.", "Pressão enorme na saída de bola deles.", "Só dois no meio pra cobrir o campo inteiro."],
  ["4-3-3", B4+",MC 73 34,MC 50 32,MC 27 34,PD 85 47,ATA 50 50,PE 15 47", "Três no meio e três na frente. Forma triângulo em todo canto.", "Sempre tem alguém perto pra receber.", "Os pontas precisam ajudar a marcar."],
  ["4-3-3 Contenção", B4+",VOL 50 27,MC 70 35,MC 30 35,PD 85 47,ATA 50 50,PE 15 47", "O 4-3-3 com um volante fixo na frente da zaga.", "O volante limpa o erro dos outros. Boa pra time em aprendizado.", "Se o volante sai do lugar, abre um buraco no meio."],
  ["4-3-3 Defensivo", B4+",VOL 63 28,VOL 37 28,MC 50 36,PD 85 47,ATA 50 50,PE 15 47", "O 4-3-3 com dois volantes atrás e um meia central.", "Muito firme no centro.", "Pouca gente chegando na área."],
  ["4-3-3 Ofensivo", B4+",MC 68 32,MC 32 32,MEI 50 41,PD 85 47,ATA 50 50,PE 15 47", "O 4-3-3 com um meia solto atrás do atacante.", "Bom pra tabelar na entrada da área.", "Ninguém fica fixo na frente da zaga."],
  ["4-3-1-2", B4+",MC 74 33,MC 50 30,MC 26 33,MEI 50 41,ATA 62 50,ATA 38 50", "Três no meio, um meia e dois atacantes. Tudo por dentro.", "Superioridade no centro. É das mais usadas no FC 27.", "Os laterais são os únicos abertos e cansam rápido."],
  ["4-3-2-1", B4+",MC 74 33,MC 50 31,MC 26 33,SA 66 44,SA 34 44,ATA 50 50", "A árvore de Natal: afunila até o atacante.", "Contra-ataque com três jogadores próximos.", "Dá os lados do campo de presente."],
  ["4-1-2-1-2", B4+",VOL 50 26,MD 84 35,ME 16 35,MEI 50 42,ATA 61 50,ATA 39 50", "Um losango no meio com os lados abertos.", "Tem passe curto e tem largura.", "O volante marca sozinho no centro."],
  ["4-1-2-1-2 Fechado", B4+",VOL 50 26,MC 68 34,MC 32 34,MEI 50 42,ATA 61 50,ATA 39 50", "O losango apertado, com quatro jogadores por dentro.", "Toque de bola rápido pelo meio.", "Sem lateral subindo, o time todo se embola."],
  ["4-1-3-2", B4+",VOL 50 26,MD 85 37,MC 50 36,ME 15 37,ATA 61 50,ATA 39 50", "Um volante segura e cinco jogam pra frente.", "Chega com muita gente.", "Perdeu a bola, só tem um na proteção."],
  ["4-1-4-1", B4+",VOL 50 26,MD 87 38,MC 63 35,MC 37 35,ME 13 38,ATA 50 50", "Um volante entre duas linhas de quatro e um atacante.", "Difícil de furar pelo meio.", "O atacante passa tempo isolado."],
  ["4-5-1", B4+",MD 87 37,MC 50 31,ME 13 37,MEI 67 40,MEI 33 40,ATA 50 50", "Cinco no meio, com dois meias mais soltos.", "Controla a posse.", "Um atacante só pra brigar com dois zagueiros."],
  ["4-5-1 Fechado", B4+",MD 87 37,MC 69 33,MC 50 31,MC 31 33,ME 13 37,ATA 50 50", "Cinco em linha no meio. Um ônibus educado.", "Quase não sobra espaço pra eles.", "Pra sair, precisa de contra-ataque bem feito."],
  ["3-4-3", B3+",MD 88 34,MC 61 32,MC 39 32,ME 12 34,PD 82 47,ATA 50 50,PE 18 47", "Três zagueiros e três atacantes.", "Pressiona alto com muita gente.", "Os meias dos lados viram laterais quando perde a bola."],
  ["3-4-1-2", B3+",MD 88 34,MC 61 31,MC 39 31,ME 12 34,MEI 50 41,ATA 61 50,ATA 39 50", "Três zagueiros, um meia e dois atacantes.", "Ataque forte pelo centro.", "Espaço nas costas dos meias abertos."],
  ["3-4-2-1", B3+",MD 88 34,MC 61 31,MC 39 31,ME 12 34,MEI 66 43,MEI 34 43,ATA 50 50", "Dois meias trabalhando atrás de um atacante.", "Os dois meias confundem a marcação.", "Exige gente que saiba a hora de voltar."],
  ["3-5-2", B3+",MD 89 36,VOL 63 28,VOL 37 28,ME 11 36,MEI 50 41,ATA 61 50,ATA 39 50", "Cinco no meio, sendo dois volantes.", "Domina o meio-campo.", "Bola longa nas pontas machuca."],
  ["3-1-4-2", B3+",VOL 50 26,MD 88 37,MC 63 35,MC 37 35,ME 12 37,ATA 61 50,ATA 39 50", "Um volante segura e seis atacam.", "Volume ofensivo absurdo.", "Avançada demais pra time que ainda está aprendendo."],
  ["5-3-2", B5+",MC 72 33,MC 50 31,MC 28 33,ATA 61 49,ATA 39 49", "Cinco atrás, com os alas subindo pelo lado.", "Dá segurança: tem sempre alguém na cobertura.", "Se os alas não sobem, não tem ataque."],
  ["5-2-1-2", B5+",MC 63 31,MC 37 31,MEI 50 40,ATA 61 49,ATA 39 49", "Cinco atrás e um meia armando pra dupla.", "Contra-ataque direto e perigoso.", "Dois no meio correm por quatro."],
  ["5-2-3", B5+",MC 62 32,MC 38 32,PD 82 47,ATA 50 50,PE 18 47", "Cinco atrás, três na frente e pouca gente no meio.", "Bola longa pros pontas funciona bem.", "O meio-campo é deles."],
  ["5-4-1", B5+",MD 85 37,MC 62 33,MC 38 33,ME 15 37,ATA 50 49", "Nove atrás da linha da bola.", "Pra segurar resultado no fim.", "Vai sofrer pressão o jogo inteiro."],
].map(([nome, s, oque, bom, cuidado]) => ({
  nome, oque, bom, cuidado, tras: +nome[0],
  slots: ("GOL 50 5," + s).split(",").map(t => { const [pos, x, y] = t.split(" "); return { pos, x: +x, y: +y }; })
}));
const PRINCIPAL = "4-2-3-1 Aberto";   // a formação do clube
const INICIANTE = [PRINCIPAL, "4-4-2", "4-3-3 Contenção", "4-2-1-3", "4-1-4-1", "5-3-2"];

// Números que cada posição prefere, no padrão brasileiro.
const NUMEROS = { GOL:[1], LD:[2], ADD:[2], ZAG:[3,4,13], LE:[6], ADE:[6], VOL:[5,8,15], MC:[8,5,10,18], MEI:[10,20,21], MD:[7,17], ME:[11,16], PD:[7], PE:[11], SA:[10,11], ATA:[9,19] };

const POSICOES = {
  GOL: ["Goleiro", "Sai jogando com o zagueiro livre. Se ninguém estiver livre, chuta pra longe.", "Fica no meio do gol e sai quando o atacante passar sozinho.", "Sair do gol cedo demais e levar por cobertura."],
  ZAG: ["Zagueiro", "Toque simples pro lateral ou pro volante. Nada de driblar aqui.", "Fica entre o atacante e o gol. Segura a posição e espera o erro.", "Dar bote seco. Se você errar, é gol."],
  LD: ["Lateral direito", "Abre na linha lateral e dá opção. Sobe quando o ponta entrar por dentro.", "Fecha o ponta deles e não deixa cruzar.", "Subir e esquecer de voltar."],
  LE: ["Lateral esquerdo", "Abre na linha lateral e dá opção. Sobe quando o ponta entrar por dentro.", "Fecha o ponta deles e não deixa cruzar.", "Subir e esquecer de voltar."],
  ADD: ["Ala direito", "O lado direito inteiro é seu. Sobe até a linha de fundo.", "Volta e vira o quinto homem da defesa.", "Gastar o fôlego todo no primeiro tempo."],
  ADE: ["Ala esquerdo", "O lado esquerdo inteiro é seu. Sobe até a linha de fundo.", "Volta e vira o quinto homem da defesa.", "Gastar o fôlego todo no primeiro tempo."],
  VOL: ["Volante", "Aparece pro zagueiro tocar e vira o jogo pro outro lado.", "Protege a frente da zaga. Corta passe mais do que dá carrinho.", "Ir atrás da bola e largar o meio aberto."],
  MC: ["Meio-campista", "Oferece passe curto e avança quando a jogada passa por você.", "Volta junto e marca o meia deles.", "Ficar parado do lado de quem está com a bola."],
  MEI: ["Meia atacante", "Recebe entre o meio e a zaga deles, vira e procura o atacante.", "Atrapalha o volante deles na saída de bola.", "Segurar a bola demais. Dois toques e solta."],
  MD: ["Meia direita", "Dá largura, cruza ou corta pra dentro.", "Volta pra ajudar o lateral direito.", "Ir pro meio e embolar com todo mundo."],
  ME: ["Meia esquerda", "Dá largura, cruza ou corta pra dentro.", "Volta pra ajudar o lateral esquerdo.", "Ir pro meio e embolar com todo mundo."],
  PD: ["Ponta direita", "Fica aberto, espera a bola e parte pra cima do lateral.", "Acompanha o lateral deles quando ele subir.", "Correr antes do passe e ficar impedido."],
  PE: ["Ponta esquerda", "Fica aberto, espera a bola e parte pra cima do lateral.", "Acompanha o lateral deles quando ele subir.", "Correr antes do passe e ficar impedido."],
  SA: ["Segundo atacante", "Joga perto do atacante, tabela e chega de trás pra finalizar.", "Pressiona o zagueiro que está com a bola.", "Fazer a mesma corrida que o atacante."],
  ATA: ["Atacante", "Fica na linha do último zagueiro e corre na hora do passe.", "Fecha o passe do zagueiro pro volante.", "Viver impedido e pedir bola o tempo todo."],
};

// As 37 funções (roles) do FC 27, por grupo de posição.
const F = {
  GOL: [["Goalkeeper","Goleiro raiz. Fica no gol."],["Sweeper Keeper","Sai da área pra cortar bola longa."],["Ball-Playing Keeper","Participa do toque de bola como mais um zagueiro."]],
  ZAG: [["Defender","Guarda a posição. A escolha segura."],["Stopper","Sai da linha pra dar o bote cedo."],["Ball-Playing Defender","Zagueiro que arma o jogo de trás."],["Wide Back","Zagueiro que abre pro lado, quase um lateral."]],
  LAT: [["Fullback","Lateral equilibrado, defende primeiro."],["Falseback","Entra pro meio e vira volante com a bola."],["Wingback","Sobe e desce o corredor inteiro."],["Attacking Wingback","Quase um ponta. Alguém precisa cobrir."],["Inverted Wingback","Ataca por dentro, não pela linha."]],
  VOL: [["Holding","Fica na frente da zaga e não sai."],["Centre-Half","Recua e vira terceiro zagueiro."],["Deep-Lying Playmaker","Busca a bola atrás e distribui."],["Wide Half","Cobre o lado quando o lateral sobe."],["Box Crasher","Aparece na área de surpresa."]],
  MC: [["Box-to-Box","Ajuda nas duas áreas. Haja fôlego."],["Holding","Segura a posição e dá equilíbrio."],["Deep-Lying Playmaker","Arma o jogo vindo de trás."],["Playmaker","Aparece perto da área pra criar."],["Half-Winger","Cai pro lado do campo."]],
  MEI: [["Playmaker","Procura espaço pra dar o último passe."],["Shadow Striker","Chega de trás como atacante."],["Half-Winger","Abre pro lado e combina com o ponta."],["Classic 10","O camisa 10: pouca corrida, muita bola."]],
  MEL: [["Winger","Fica aberto e vai à linha de fundo."],["Wide Midfielder","Ataca e volta pra marcar."],["Wide Playmaker","Sai do lado pra armar por dentro."],["Inside Forward","Corta pra dentro pra finalizar."]],
  PON: [["Winger","Fica aberto e vai à linha de fundo."],["Inside Forward","Corta pra dentro pra finalizar."],["Wide Playmaker","Sai do lado pra armar por dentro."]],
  ATA: [["Advanced Forward","Ataca as costas da zaga o tempo todo."],["Poacher","Vive na área esperando a sobra."],["False 9","Recua pra puxar o zagueiro e abrir espaço."],["Target Forward","Pivô: segura a bola e espera o time."]],
};
const FUNCOES = { GOL:F.GOL, ZAG:F.ZAG, LD:F.LAT, LE:F.LAT, ADD:F.LAT, ADE:F.LAT, VOL:F.VOL, MC:F.MC, MEI:F.MEI, MD:F.MEL, ME:F.MEL, PD:F.PON, PE:F.PON, SA:F.ATA, ATA:F.ATA };

// Aulas. n = nosso time, e = eles (índice do jogador: [x, y] no campo). d = desenhos do passo. hl = quem olhar.
// Nosso time: 4-3-3 Contenção → 0 GOL 1 LD 2 ZAG 3 ZAG 4 LE 5 VOL 6 MC(dir) 7 MC(esq) 8 PD 9 ATA 10 PE
// Eles: 4-4-2 → 0 GOL 1 LD 2 ZAG 3 ZAG 4 LE 5 MD 6 MC 7 MC 8 ME 9 ATA 10 ATA (do lado contrário)
const AULAS = [   // nosso time no 4-2-3-1 Aberto: 1 LD, 2 e 3 ZAG, 4 LE, 5 e 6 VOL, 7 MD, 8 MEI, 9 ME, 10 ATA
  { nome: "Quem é quem no campo", sobre: "Os quatro setores do time e o trabalho de cada um.", passos: [
    { t: "Goleiro e defesa. Trabalho número um: não tomar gol. Com a bola, toque simples.", bola: [50,9], hl: [0,1,2,3,4] },
    { t: "Os dois volantes. Protegem a zaga e começam a jogada. Quando um sobe, o outro fica.", bola: [50,25], hl: [5,6] },
    { t: "Os três meias. Dois abertos, colados na linha, e um por dentro que liga o meio com o ataque.", bola: [50,34], hl: [7,8,9] },
    { t: "O atacante. Joga perto do gol deles, segura a bola e finaliza.", bola: [50,43], hl: [10] },
    { t: "O time anda junto. Quando a bola sobe, todo mundo sobe um pouco e mantém a distância.", bola: [54,57], n: {0:[50,14],1:[86,42],2:[63,34],3:[37,34],4:[14,42],5:[62,46],6:[38,46],7:[90,59],8:[51,60],9:[10,59],10:[50,73]} },
  ]},
  { nome: "Não corra atrás da bola", sobre: "O erro clássico de quem está começando, e como parar com ele.", passos: [
    { t: "Errado: todo mundo foi na bola. Parece esforço, mas o campo inteiro ficou livre pra eles.", bola: [29,40], n: {1:[72,20],3:[33,26],4:[20,38],5:[38,38],6:[29,34],7:[55,40],8:[38,46],9:[20,47],10:[29,51]}, e: {5:[28,43],6:[62,50],8:[88,42],9:[49,29],10:[68,32]}, hl: [4,5,6,7,8,9,10], d: [["zona",[62,24],[96,52]]] },
    { t: "Um passe e acabou: o jogador deles está sozinho do outro lado.", bola: [87,35], e: {8:[88,38]}, d: [["passe",[31,40],[85,36]]] },
    { t: "Certo: só um aperta quem está com a bola. Os outros guardam sua região.", bola: [29,42], n: {1:[84,21],3:[37,18],4:[14,26],5:[56,31],6:[31,36],7:[83,38],8:[49,40],9:[13,42],10:[50,51]}, e: {5:[28,45],6:[61,53],8:[86,50],9:[43,27],10:[67,26]}, hl: [6] },
  ]},
  { nome: "Tabela, o famoso um-dois", sobre: "Toca, corre e recebe na frente. A primeira jogada pra aprender.", passos: [
    { t: "Você é o meia central e tem um marcador na sua frente. Não tente driblar.", bola: [66,53.6], n: {5:[70,36],6:[40,33],7:[89,60],8:[66,50],9:[13,56],10:[54,66]}, e: {2:[39,76],3:[56,73],6:[38,67],7:[64,57],10:[57,41]}, hl: [8], d: [["passe",[65,54],[55,64]]] },
    { t: "Toca no atacante e corre pro espaço, sem parar pra admirar o passe.", bola: [57.5,65], n: {8:[72,57]}, e: {7:[62,60]}, hl: [8,10], d: [["corrida",[72,59],[75,65],[72,75]]] },
    { t: "Ele devolve na frente. Em dois toques você passou pelo marcador.", bola: [72,76], n: {8:[71,73]}, e: {3:[60,75],7:[65,60]}, hl: [8], d: [["corrida",[71,77],[66,83],[60,88]]] },
  ]},
  { nome: "Lateral passando nas costas", sobre: "Como criar um dois contra um pelo lado do campo.", passos: [
    { t: "O meia direita recebe aberto e chama a marcação do lateral deles.", bola: [83,64], n: {1:[89,46],5:[66,40],7:[86,61],8:[66,55],10:[50,68]}, e: {4:[84,70],8:[77,55],10:[56,48]}, hl: [7], d: [["corrida",[91,48],[96,60],[93,76]]] },
    { t: "Ele leva a bola pra dentro. O marcador vai junto e abre o corredor.", bola: [73,67], n: {1:[95,60],7:[74,64]}, e: {4:[76,72]}, hl: [1,7], d: [["passe",[75,68],[93,78]]] },
    { t: "O lateral recebe livre e cruza. Enquanto isso, um volante cobre o lugar dele.", bola: [92,80], n: {1:[93,77],5:[82,42],9:[26,83],10:[50,84]}, e: {4:[83,77]}, hl: [1,5], d: [["passe",[92,81],[53,88]]] },
  ]},
  { nome: "Impedimento sem mistério", sobre: "A linha amarela mostra até onde você pode ir.", imp: true, passos: [
    { t: "A linha amarela passa pelo penúltimo jogador deles. O último costuma ser o goleiro.", bola: [50,53.6], n: {8:[49,50],10:[54,70]}, e: {1:[15,75],2:[38,74],3:[64,74],4:[85,75],6:[36,64],7:[66,63]}, hl: [10] },
    { t: "Impedido: você passou da linha antes do passe sair. Lance anulado.", n: {10:[54,82]}, hl: [10], d: [["passe",[50,53],[54,79]]] },
    { t: "Certo: espera na linha, sem passar dela, olhando quem está com a bola.", n: {10:[52,73]}, hl: [10], d: [["passe",[50,53],[55,84]],["corrida",[52,75],[54,80],[55,86]]] },
    { t: "Correu junto com o passe? Valeu. O que conta é onde você estava quando a bola saiu.", bola: [55,86], n: {10:[55,83]}, hl: [10] },
  ]},
  { nome: "Marcar sem dar bote", sobre: "Um segura, outro cobre. Paciência ganha a bola.", passos: [
    { t: "Ele vem com a bola. O volante mais perto se aproxima e para a dois passos. Não corre reto nele.", bola: [38,34], n: {3:[38,16],5:[54,27],6:[35,24],8:[52,41],10:[50,52]}, e: {6:[38,37],9:[24,19],10:[66,25]}, hl: [6], d: [["corrida",[35,26],[35.5,28.5],[37,31.5]]] },
    { t: "O outro volante fica atrás, na diagonal. Se o primeiro for driblado, ele está lá.", n: {5:[47,22],6:[37,29]}, hl: [5,6], d: [["zona",[30,18],[54,32]]] },
    { t: "Sem passe e sem espaço, ele erra ou volta. Aí sim você toma a bola.", bola: [38.5,33], n: {6:[37,29.5]}, e: {6:[41,39]}, hl: [6] },
  ]},
  { nome: "Linha alta e linha baixa", sobre: "Quando apertar lá em cima e quando esperar atrás.", passos: [
    { t: "Linha baixa: todo mundo perto do gol. Sem espaço nas costas, mas eles têm a bola.", bola: [43,47], n: {1:[80,15],2:[60,12],3:[40,12],4:[20,15],5:[60,21],6:[40,21],7:[82,29],8:[50,31],9:[18,29],10:[50,42]}, e: {1:[12,56],2:[38,62],3:[62,62],4:[88,56],5:[14,40],6:[42,50],7:[62,47],8:[86,40],9:[39,29],10:[62,29]}, d: [["zona",[12,8],[88,33]]] },
    { t: "Linha alta: o time sobe junto e rouba a bola perto do gol deles.", bola: [39,84], n: {0:[50,18],1:[82,50],2:[63,45],3:[37,45],4:[18,50],5:[62,60],6:[40,60],7:[80,74],8:[52,68],9:[22,74],10:[46,80]}, e: {0:[50,95],1:[13,83],2:[37,87],3:[62,85],4:[87,83],5:[11,64],6:[34,73],7:[65,73],8:[89,63],9:[45,52],10:[56,52]} },
    { t: "O risco: uma bola longa nas costas da zaga. Só jogue assim se todo mundo apertar junto.", bola: [45,27], n: {2:[59,37],3:[40,37]}, e: {9:[45,30]}, d: [["passe",[39,83],[45,33]]], hl: [2,3] },
  ]},
  { nome: "Contra-ataque em três passes", sobre: "Roubou, olhou pra frente, matou o jogo.", passos: [
    { t: "O volante rouba a bola. Eles estão todos no ataque e desorganizados. Passe um: no meia central.", bola: [52,29], n: {5:[52,27],6:[37,25],7:[85,40],8:[52,43],9:[15,40],10:[50,57]}, e: {1:[14,54],2:[38,65],3:[64,65],4:[88,53],5:[18,30],6:[40,36],7:[65,36],8:[84,29],9:[46,18],10:[55,19]}, hl: [5], d: [["passe",[52,30],[52,41]]] },
    { t: "Os meias abertos correm na mesma hora, cada um do seu lado. Passe dois: na frente do meia direita.", bola: [53,46.6], n: {7:[85,56],9:[15,56],10:[50,61]}, e: {1:[24,51],4:[76,50]}, hl: [7,8,9], d: [["passe",[54,47],[84,73]],["corrida",[86,58],[87,66],[85,74]],["corrida",[15,58],[18,68],[24,78]]] },
    { t: "Bola na direita. O atacante e o meia esquerda entram na área em lugares diferentes.", bola: [82,78], n: {7:[83,75],8:[53,62],9:[30,78],10:[56,78]}, e: {2:[45,76],3:[67,79],4:[88,63]}, hl: [7], d: [["passe",[81,79],[45,89]]] },
    { t: "Passe três, pro lado, e gol. Sozinho com o goleiro, passar vale mais que chutar.", bola: [46,97], n: {9:[42,89],10:[55,88]}, e: {0:[58,95]}, hl: [9] },
  ]},
  { nome: "Cruzamento pra trás", sobre: "Chegou na linha de fundo? Olha quem vem de frente pro gol.", passos: [
    { t: "O meia direita chega no fundo. Os zagueiros correm pro gol olhando a bola.", bola: [86,91], n: {5:[69,58],6:[47,58],7:[88,88],8:[59,71],9:[29,85],10:[48,86]}, e: {0:[54,96],1:[32,93],2:[42,92],3:[62,92],4:[79,86],6:[37,79],7:[47,78]}, hl: [7] },
    { t: "Na frente do gol está lotado. Sobra espaço na marca do pênalti.", n: {8:[60,77]}, hl: [8], d: [["zona",[52,81],[71,88]],["passe",[85,90],[62,84]]] },
    { t: "Rola pra trás e o meia central, que vem de frente, bate de primeira.", bola: [60,84], n: {8:[60,81]}, hl: [8], d: [["passe",[59,86],[47,99]]] },
  ]},
];

const DICIONARIO = [
  ["Bagre","Jogador ruim de bola. Aqui é título temporário."],
  ["Lobby","A sala onde o time se junta antes da partida."],
  ["Pro","Seu jogador criado no Clubs. É ele que você controla."],
  ["Função (role)","O comportamento da posição. Dois volantes com funções diferentes jogam diferente."],
  ["PlayStyle","Habilidade especial do seu Pro, como passe em profundidade ou carrinho melhor."],
  ["Enfiada","Passe no espaço, pro companheiro correr atrás."],
  ["Tabela","Tocar, correr e receber de volta. Também chamada de um-dois."],
  ["Bote","A tentativa de tomar a bola. Se errar, você sai da jogada."],
  ["Cobertura","Ficar atrás do companheiro que foi marcar, pro caso de ele ser driblado."],
  ["Compactar","O time ficar junto, sem buraco entre defesa, meio e ataque."],
  ["Virar o jogo","Levar a bola pro lado oposto, onde tem menos gente."],
  ["Pivô","Atacante que recebe de costas e segura a bola até o time chegar."],
  ["Linha de fundo","A linha do gol. Chegar nela dá o melhor ângulo pra cruzar pra trás."],
  ["Meia-lua","O arco na entrada da área. Zona boa de chute."],
  ["Segunda bola","A sobra depois de uma dividida. Quem está ligado fica com ela."],
  ["Ônibus","Defender com o time todo atrás. Feio e às vezes necessário."],
];
const CONTROLES = [
  ["Com a bola", [["Passe rasteiro","✕","A"],["Enfiada","△","Y"],["Cruzamento ou bola alta","□","X"],["Chute","○","B"],["Chute colocado","R1 + ○","RB + B"],["Correr","R2","RT"],["Proteger a bola","L2","LT"]]],
  ["Sem a bola", [["Pedir passe","✕","A"],["Pedir enfiada","△","Y"],["Bote em pé","○","B"],["Carrinho","□","X"],["Marcar de frente, sem bote","L2","LT"]]],
];
