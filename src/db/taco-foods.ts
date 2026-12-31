// GERADO por scripts/import-taco.mjs — não editar à mão.
//
// Fonte: Tabela Brasileira de Composição de Alimentos – TACO.
// NEPA – Núcleo de Estudos e Pesquisas em Alimentação, UNICAMP.
// 4ª edição revisada e ampliada, Campinas, 2011.
// Reprodução permitida com citação da fonte (ficha catalográfica da obra).
//
// [nome, categoria, kcal, carboidratos g, proteína g, lipídios g, fibra g, sódio mg]
// Valores por 100 g de parte comestível, arredondados da tabela original.

export type TacoRow = [
  name: string,
  category: string,
  kcal: number,
  carbs: number,
  protein: number,
  fat: number,
  fiber: number,
  sodium: number,
];

export const TACO_ROWS: TacoRow[] = [
  ["Arroz integral cozido", "Cereais", 124, 25.8, 2.6, 1, 2.7, 1],
  ["Arroz integral cru", "Cereais", 360, 77.5, 7.3, 1.9, 4.8, 2],
  ["Arroz tipo 1 cozido", "Cereais", 128, 28.1, 2.5, 0.2, 1.6, 1],
  ["Arroz tipo 1 cru", "Cereais", 358, 78.8, 7.2, 0.3, 1.6, 1],
  ["Arroz tipo 2 cozido", "Cereais", 130, 28.2, 2.6, 0.4, 1.1, 2],
  ["Arroz tipo 2 cru", "Cereais", 358, 78.9, 7.2, 0.3, 1.7, 1],
  ["Aveia flocos crua", "Cereais", 394, 66.6, 13.9, 8.5, 9.1, 5],
  ["Biscoito doce maisena", "Cereais", 443, 75.2, 8.1, 12, 2.1, 352],
  ["Biscoito doce recheado com chocolate", "Cereais", 472, 70.5, 6.4, 19.6, 3, 239],
  ["Biscoito doce recheado com morango", "Cereais", 471, 71, 5.7, 19.6, 1.5, 230],
  ["Biscoito doce wafer recheado de chocolate", "Cereais", 502, 67.5, 5.6, 24.7, 1.8, 137],
  ["Biscoito doce wafer recheado de morango", "Cereais", 513, 67.4, 4.5, 26.4, 0.8, 120],
  ["Biscoito salgado cream cracker", "Cereais", 432, 68.7, 10.1, 14.4, 2.5, 854],
  ["Bolo mistura para", "Cereais", 419, 84.7, 6.2, 6.1, 1.7, 463],
  ["Bolo pronto aipim", "Cereais", 324, 47.9, 4.4, 12.7, 0.7, 111],
  ["Bolo pronto chocolate", "Cereais", 410, 54.7, 6.2, 18.5, 1.4, 283],
  ["Bolo pronto coco", "Cereais", 333, 52.3, 5.7, 11.3, 1.1, 190],
  ["Bolo pronto milho", "Cereais", 311, 45.1, 4.8, 12.4, 0.7, 134],
  ["Canjica branca crua", "Cereais", 358, 78.1, 7.2, 1, 5.5, 1],
  ["Canjica com leite integral", "Cereais", 112, 23.6, 2.4, 1.2, 1.2, 28],
  ["Cereais milho flocos com sal", "Cereais", 370, 80.8, 7.3, 1.6, 5.3, 272],
  ["Cereais milho flocos sem sal", "Cereais", 363, 80.4, 6.9, 1.2, 1.8, 31],
  ["Cereais mingau milho infantil", "Cereais", 394, 87.3, 6.4, 1.1, 3.2, 399],
  ["Cereais mistura para vitamina trigo cevada e aveia", "Cereais", 381, 81.6, 8.9, 2.1, 5, 1163],
  ["Cereal matinal milho", "Cereais", 365, 83.8, 7.2, 1, 4.1, 655],
  ["Cereal matinal milho açúcar", "Cereais", 377, 88.8, 4.7, 0.7, 2.1, 405],
  ["Creme de arroz pó", "Cereais", 386, 83.9, 7, 1.2, 1.1, 1],
  ["Creme de milho pó", "Cereais", 333, 86.1, 4.8, 1.6, 3.7, 594],
  ["Curau milho verde", "Cereais", 78, 13.9, 2.4, 1.6, 0.5, 21],
  ["Curau milho verde mistura para", "Cereais", 402, 79.8, 2.2, 13.4, 2.5, 223],
  ["Farinha de arroz enriquecida", "Cereais", 363, 85.5, 1.3, 0.3, 0.6, 17],
  ["Farinha de centeio integral", "Cereais", 336, 73.3, 12.5, 1.8, 15.5, 41],
  ["Farinha de milho amarela", "Cereais", 351, 79.1, 7.2, 1.5, 5.5, 45],
  ["Farinha de rosca", "Cereais", 371, 75.8, 11.4, 1.5, 4.8, 333],
  ["Farinha de trigo", "Cereais", 360, 75.1, 9.8, 1.4, 2.3, 1],
  ["Farinha láctea de cereais", "Cereais", 415, 77.8, 11.9, 5.8, 1.9, 125],
  ["Lasanha massa fresca cozida", "Cereais", 164, 32.5, 5.8, 1.2, 1.6, 207],
  ["Lasanha massa fresca crua", "Cereais", 220, 45.1, 7, 1.3, 1.6, 667],
  ["Macarrão instantâneo", "Cereais", 436, 62.4, 8.8, 17.2, 5.6, 1516],
  ["Macarrão trigo cru", "Cereais", 371, 77.9, 10, 1.3, 2.9, 7],
  ["Macarrão trigo cru com ovos", "Cereais", 371, 76.6, 10.3, 2, 2.3, 15],
  ["Milho amido cru", "Cereais", 361, 87.1, 0.6, 0, 0.7, 8],
  ["Milho fubá cru", "Cereais", 353, 78.9, 7.2, 1.9, 4.7, 0],
  ["Milho verde cru", "Cereais", 138, 28.6, 6.6, 0.6, 3.9, 1],
  ["Milho verde enlatado drenado", "Cereais", 98, 17.1, 3.2, 2.4, 4.6, 260],
  ["Mingau tradicional pó", "Cereais", 373, 89.3, 0.6, 0.4, 0.9, 15],
  ["Pamonha barra para cozimento pré-cozida", "Cereais", 171, 30.7, 2.6, 4.8, 2.4, 132],
  ["Pão aveia forma", "Cereais", 343, 59.6, 12.4, 5.7, 6, 606],
  ["Pão de soja", "Cereais", 309, 56.5, 11.3, 3.6, 5.7, 663],
  ["Pão glúten forma", "Cereais", 253, 44.1, 12, 2.7, 2.5, 22],
  ["Pão milho forma", "Cereais", 292, 56.4, 8.3, 3.1, 4.3, 507],
  ["Pão trigo forma integral", "Cereais", 253, 49.9, 9.4, 3.7, 6.9, 506],
  ["Pão trigo francês", "Cereais", 300, 58.6, 8, 3.1, 2.3, 648],
  ["Pão trigo sovado", "Cereais", 311, 61.5, 8.4, 2.8, 2.4, 431],
  ["Pastel de carne cru", "Cereais", 289, 42, 10.7, 8.8, 1, 1309],
  ["Pastel de carne frito", "Cereais", 388, 43.8, 10.1, 20.1, 1, 1040],
  ["Pastel de queijo cru", "Cereais", 308, 45.9, 9.9, 9.6, 1.1, 985],
  ["Pastel de queijo frito", "Cereais", 422, 48.1, 8.7, 22.7, 0.9, 821],
  ["Pastel massa crua", "Cereais", 310, 57.4, 6.9, 5.5, 1.4, 1344],
  ["Pastel massa frita", "Cereais", 570, 49.3, 6, 40.9, 1.3, 1175],
  ["Pipoca com óleo de soja sem sal", "Cereais", 448, 70.3, 9.9, 15.9, 14.3, 4],
  ["Polenta pré-cozida", "Cereais", 103, 23.3, 2.3, 0.3, 2.4, 442],
  ["Torrada pão francês", "Cereais", 377, 74.6, 10.5, 3.3, 3.4, 829],
  ["Abóbora cabotian cozida", "Vegetais", 48, 10.8, 1.4, 0.7, 2.5, 1],
  ["Abóbora cabotian crua", "Vegetais", 39, 8.4, 1.7, 0.5, 2.2, 0],
  ["Abóbora menina brasileira crua", "Vegetais", 14, 3.3, 0.6, 0, 1.2, 0],
  ["Abóbora moranga crua", "Vegetais", 12, 2.7, 1, 0.1, 1.7, 0],
  ["Abóbora moranga refogada", "Vegetais", 29, 6, 0.4, 0.8, 1.5, 3],
  ["Abóbora pescoço crua", "Vegetais", 24, 6.1, 0.7, 0.1, 2.3, 1],
  ["Abobrinha italiana cozida", "Vegetais", 15, 3, 1.1, 0.2, 1.6, 1],
  ["Abobrinha italiana crua", "Vegetais", 19, 4.3, 1.1, 0.1, 1.4, 0],
  ["Abobrinha italiana refogada", "Vegetais", 24, 4.2, 1.1, 0.8, 1.4, 2],
  ["Abobrinha paulista crua", "Vegetais", 31, 7.9, 0.6, 0.1, 2.6, 1],
  ["Acelga crua", "Vegetais", 21, 4.6, 1.4, 0.1, 1.1, 1],
  ["Agrião cru", "Vegetais", 17, 2.3, 2.7, 0.2, 2.1, 7],
  ["Aipo cru", "Vegetais", 19, 4.3, 0.8, 0.1, 1, 10],
  ["Alface americana crua", "Vegetais", 9, 1.7, 0.6, 0.1, 1, 7],
  ["Alface crespa crua", "Vegetais", 11, 1.7, 1.3, 0.2, 1.8, 3],
  ["Alface lisa crua", "Vegetais", 14, 2.4, 1.7, 0.1, 2.3, 4],
  ["Alface roxa crua", "Vegetais", 13, 2.5, 0.9, 0.2, 2, 7],
  ["Alfavaca crua", "Vegetais", 29, 5.2, 2.7, 0.5, 4.1, 5],
  ["Alho cru", "Vegetais", 113, 23.9, 7, 0.2, 4.3, 5],
  ["Alho-poró cru", "Vegetais", 32, 6.9, 1.4, 0.1, 2.5, 2],
  ["Almeirão cru", "Vegetais", 18, 3.3, 1.8, 0.2, 2.6, 2],
  ["Almeirão refogado", "Vegetais", 65, 5.7, 1.7, 4.8, 3.4, 15],
  ["Batata baroa cozida", "Vegetais", 80, 18.9, 0.9, 0.2, 1.8, 2],
  ["Batata baroa crua", "Vegetais", 101, 24, 1, 0.2, 2.1, 0],
  ["Batata doce cozida", "Vegetais", 77, 18.4, 0.6, 0.1, 2.2, 3],
  ["Batata doce crua", "Vegetais", 118, 28.2, 1.3, 0.1, 2.6, 9],
  ["Batata frita tipo chips industrializada", "Vegetais", 543, 51.2, 5.6, 36.6, 2.5, 607],
  ["Batata inglesa cozida", "Vegetais", 52, 11.9, 1.2, 0, 1.3, 2],
  ["Batata inglesa crua", "Vegetais", 64, 14.7, 1.8, 0, 1.2, 0],
  ["Batata inglesa frita", "Vegetais", 267, 35.6, 5, 13.1, 8.1, 2],
  ["Batata inglesa sauté", "Vegetais", 68, 14.1, 1.3, 0.9, 1.4, 8],
  ["Berinjela cozida", "Vegetais", 19, 4.5, 0.7, 0.1, 2.5, 1],
  ["Berinjela crua", "Vegetais", 20, 4.4, 1.2, 0.1, 2.9, 0],
  ["Beterraba cozida", "Vegetais", 32, 7.2, 1.3, 0.1, 1.9, 23],
  ["Beterraba crua", "Vegetais", 49, 11.1, 1.9, 0.1, 3.4, 10],
  ["Biscoito polvilho doce", "Vegetais", 438, 80.5, 1.3, 12.2, 1.2, 98],
  ["Brócolis cozido", "Vegetais", 25, 4.4, 2.1, 0.5, 3.4, 2],
  ["Brócolis cru", "Vegetais", 25, 4, 3.6, 0.3, 2.9, 3],
  ["Cará cozido", "Vegetais", 78, 18.9, 1.5, 0.1, 2.6, 1],
  ["Cará cru", "Vegetais", 96, 23, 2.3, 0.1, 7.3, 0],
  ["Caruru cru", "Vegetais", 34, 6, 3.2, 0.6, 4.5, 14],
  ["Catalonha crua", "Vegetais", 24, 4.8, 1.9, 0.3, 2, 9],
  ["Catalonha refogada", "Vegetais", 63, 4.8, 2, 4.8, 3.7, 25],
  ["Cebola crua", "Vegetais", 39, 8.9, 1.7, 0.1, 2.2, 1],
  ["Cebolinha crua", "Vegetais", 20, 3.4, 1.9, 0.4, 3.6, 2],
  ["Cenoura cozida", "Vegetais", 30, 6.7, 0.8, 0.2, 2.6, 8],
  ["Cenoura crua", "Vegetais", 34, 7.7, 1.3, 0.2, 3.2, 3],
  ["Chicória crua", "Vegetais", 14, 2.9, 1.1, 0.1, 2.2, 14],
  ["Chuchu cozido", "Vegetais", 19, 4.8, 0.4, 0, 1, 2],
  ["Chuchu cru", "Vegetais", 17, 4.1, 0.7, 0.1, 1.3, 0],
  ["Coentro folhas desidratadas", "Vegetais", 309, 48, 20.9, 10.4, 37.3, 18],
  ["Couve manteiga crua", "Vegetais", 27, 4.3, 2.9, 0.5, 3.1, 6],
  ["Couve manteiga refogada", "Vegetais", 90, 8.7, 1.7, 6.6, 5.7, 11],
  ["Couve-flor crua", "Vegetais", 23, 4.5, 1.9, 0.2, 2.4, 3],
  ["Couve-flor cozida", "Vegetais", 19, 3.9, 1.2, 0.3, 2.1, 2],
  ["Espinafre Nova Zelândia cru", "Vegetais", 16, 2.6, 2, 0.2, 2.1, 17],
  ["Espinafre Nova Zelândia refogado", "Vegetais", 67, 4.2, 2.7, 5.4, 2.5, 47],
  ["Farinha de mandioca crua", "Vegetais", 361, 87.9, 1.6, 0.3, 6.4, 1],
  ["Farinha de mandioca torrada", "Vegetais", 365, 89.2, 1.2, 0.3, 6.5, 10],
  ["Farinha de puba", "Vegetais", 360, 87.3, 1.6, 0.5, 4.2, 4],
  ["Fécula de mandioca", "Vegetais", 331, 81.1, 0.5, 0.3, 0.6, 2],
  ["Feijão broto cru", "Vegetais", 39, 7.8, 4.2, 0.1, 2, 2],
  ["Inhame cru", "Vegetais", 97, 23.2, 2.1, 0.2, 1.7, 0],
  ["Jiló cru", "Vegetais", 27, 6.2, 1.4, 0.2, 4.8, 0],
  ["Jurubeba crua", "Vegetais", 126, 23.1, 4.4, 3.9, 23.9, 1],
  ["Mandioca cozida", "Vegetais", 125, 30.1, 0.6, 0.3, 1.6, 1],
  ["Mandioca crua", "Vegetais", 151, 36.2, 1.1, 0.3, 1.9, 2],
  ["Mandioca farofa temperada", "Vegetais", 406, 80.3, 2.1, 9.1, 7.8, 575],
  ["Mandioca frita", "Vegetais", 300, 50.3, 1.4, 11.2, 1.9, 9],
  ["Manjericão cru", "Vegetais", 21, 3.6, 2, 0.4, 3.3, 4],
  ["Maxixe cru", "Vegetais", 14, 2.7, 1.4, 0.1, 2.2, 11],
  ["Mostarda folha crua", "Vegetais", 18, 3.2, 2.1, 0.2, 1.9, 3],
  ["Nhoque batata cozido", "Vegetais", 181, 36.8, 5.9, 1.9, 1.8, 7],
  ["Nabo cru", "Vegetais", 18, 4.1, 1.2, 0.1, 2.6, 2],
  ["Palmito juçara em conserva", "Vegetais", 23, 4.3, 1.8, 0.4, 3.2, 514],
  ["Palmito pupunha em conserva", "Vegetais", 29, 5.5, 2.5, 0.5, 2.6, 563],
  ["Pão de queijo assado", "Vegetais", 363, 34.2, 5.1, 24.6, 0.6, 773],
  ["Pão de queijo cru", "Vegetais", 295, 38.5, 3.6, 14, 1, 405],
  ["Pepino cru", "Vegetais", 10, 2, 0.9, 0, 1.1, 0],
  ["Pimentão amarelo cru", "Vegetais", 28, 6, 1.2, 0.4, 1.9, 0],
  ["Pimentão verde cru", "Vegetais", 21, 4.9, 1.1, 0.2, 2.6, 0],
  ["Pimentão vermelho cru", "Vegetais", 23, 5.5, 1, 0.1, 1.6, 0],
  ["Polvilho doce", "Vegetais", 351, 86.8, 0.4, 0, 0.2, 2],
  ["Quiabo cru", "Vegetais", 30, 6.4, 1.9, 0.3, 4.6, 1],
  ["Rabanete cru", "Vegetais", 14, 2.7, 1.4, 0.1, 2.2, 11],
  ["Repolho branco cru", "Vegetais", 17, 3.9, 0.9, 0.1, 1.9, 4],
  ["Repolho roxo cru", "Vegetais", 31, 7.2, 1.9, 0.1, 2, 2],
  ["Repolho roxo refogado", "Vegetais", 42, 7.6, 1.8, 1.2, 1.8, 3],
  ["Rúcula crua", "Vegetais", 13, 2.2, 1.8, 0.1, 1.7, 9],
  ["Salsa crua", "Vegetais", 33, 5.7, 3.3, 0.6, 1.9, 2],
  ["Seleta de legumes enlatada", "Vegetais", 57, 12.7, 3.4, 0.4, 3.1, 398],
  ["Serralha crua", "Vegetais", 30, 4.9, 2.7, 0.7, 3.5, 19],
  ["Taioba crua", "Vegetais", 34, 5.4, 2.9, 0.9, 4.5, 1],
  ["Tomate com semente cru", "Vegetais", 15, 3.1, 1.1, 0.2, 1.2, 1],
  ["Tomate extrato", "Vegetais", 61, 15, 2.4, 0.2, 2.8, 498],
  ["Tomate molho industrializado", "Vegetais", 38, 7.7, 1.4, 0.9, 3.1, 418],
  ["Tomate purê", "Vegetais", 28, 6.9, 1.4, 0, 1, 104],
  ["Tomate salada", "Vegetais", 21, 5.1, 0.8, 0, 2.3, 5],
  ["Vagem crua", "Vegetais", 25, 5.3, 1.8, 0.2, 2.4, 0],
  ["Abacate cru", "Frutas", 96, 6, 1.2, 8.4, 6.3, 0],
  ["Abacaxi cru", "Frutas", 48, 12.3, 0.9, 0.1, 1, 0],
  ["Abacaxi polpa congelada", "Frutas", 31, 7.8, 0.5, 0.1, 0.3, 1],
  ["Abiu cru", "Frutas", 62, 14.9, 0.8, 0.7, 1.7, 0],
  ["Açaí polpa com xarope de guaraná e glucose", "Frutas", 110, 21.5, 0.7, 3.7, 1.7, 15],
  ["Açaí polpa congelada", "Frutas", 58, 6.2, 0.8, 3.9, 2.6, 5],
  ["Acerola crua", "Frutas", 33, 8, 0.9, 0.2, 1.5, 0],
  ["Acerola polpa congelada", "Frutas", 22, 5.5, 0.6, 0, 0.7, 1],
  ["Ameixa calda enlatada", "Frutas", 183, 46.9, 0.4, 0, 0.5, 3],
  ["Ameixa crua", "Frutas", 53, 13.9, 0.8, 0, 2.4, 0],
  ["Ameixa em calda enlatada drenada", "Frutas", 177, 47.7, 1, 0.3, 4.5, 3],
  ["Atemóia crua", "Frutas", 97, 25.3, 1, 0.3, 2.1, 1],
  ["Banana da terra crua", "Frutas", 128, 33.7, 1.4, 0.2, 1.5, 0],
  ["Banana doce em barra", "Frutas", 280, 75.7, 2.2, 0.1, 3.8, 10],
  ["Banana figo crua", "Frutas", 105, 27.8, 1.1, 0.1, 2.8, 0],
  ["Banana maçã crua", "Frutas", 87, 22.3, 1.8, 0.1, 2.6, 0],
  ["Banana nanica crua", "Frutas", 92, 23.8, 1.4, 0.1, 1.9, 0],
  ["Banana ouro crua", "Frutas", 112, 29.3, 1.5, 0.2, 2, 0],
  ["Banana pacova crua", "Frutas", 78, 20.3, 1.2, 0.1, 2, 1],
  ["Banana prata crua", "Frutas", 98, 26, 1.3, 0.1, 2, 0],
  ["Cacau cru", "Frutas", 74, 19.4, 1, 0.1, 2.2, 1],
  ["Cajá-Manga cru", "Frutas", 46, 11.4, 1.3, 0, 2.6, 1],
  ["Cajá polpa congelada", "Frutas", 26, 6.4, 0.6, 0.2, 1.4, 7],
  ["Caju cru", "Frutas", 43, 10.3, 1, 0.3, 1.7, 3],
  ["Caju polpa congelada", "Frutas", 37, 9.4, 0.5, 0.2, 0.8, 4],
  ["Caju suco concentrado envasado", "Frutas", 45, 10.7, 0.4, 0.2, 0.6, 45],
  ["Caqui chocolate cru", "Frutas", 71, 19.3, 0.4, 0.1, 6.5, 2],
  ["Carambola crua", "Frutas", 46, 11.5, 0.9, 0.2, 2, 4],
  ["Ciriguela crua", "Frutas", 76, 18.9, 1.4, 0.4, 3.9, 2],
  ["Cupuaçu cru", "Frutas", 49, 10.4, 1.2, 1, 3.1, 3],
  ["Cupuaçu polpa congelada", "Frutas", 49, 11.4, 0.8, 0.6, 1.6, 1],
  ["Figo cru", "Frutas", 41, 10.2, 1, 0.2, 1.8, 0],
  ["Figo enlatado em calda", "Frutas", 184, 50.3, 0.6, 0.2, 2, 7],
  ["Fruta-pão crua", "Frutas", 67, 17.2, 1.1, 0.2, 5.5, 1],
  ["Goiaba branca com casca crua", "Frutas", 52, 12.4, 0.9, 0.5, 6.3, 0],
  ["Goiaba doce em pasta", "Frutas", 269, 74.1, 0.6, 0, 3.7, 4],
  ["Goiaba doce cascão", "Frutas", 286, 78.7, 0.4, 0.1, 4.4, 11],
  ["Goiaba vermelha com casca crua", "Frutas", 54, 13, 1.1, 0.4, 6.2, 0],
  ["Graviola crua", "Frutas", 62, 15.8, 0.8, 0.2, 1.9, 4],
  ["Graviola polpa congelada", "Frutas", 38, 9.8, 0.6, 0.1, 1.2, 3],
  ["Jabuticaba crua", "Frutas", 58, 15.3, 0.6, 0.1, 2.3, 0],
  ["Jaca crua", "Frutas", 88, 22.5, 1.4, 0.3, 2.4, 2],
  ["Jambo cru", "Frutas", 27, 6.5, 0.9, 0.1, 5.1, 22],
  ["Jamelão cru", "Frutas", 41, 10.6, 0.5, 0.1, 1.8, 1],
  ["Kiwi cru", "Frutas", 51, 11.5, 1.3, 0.6, 2.7, 0],
  ["Laranja baía crua", "Frutas", 45, 11.5, 1, 0.1, 1.1, 0],
  ["Laranja baía suco", "Frutas", 37, 8.7, 0.7, 0, 0, 0],
  ["Laranja da terra crua", "Frutas", 51, 12.9, 1.1, 0.2, 4, 1],
  ["Laranja da terra suco", "Frutas", 41, 9.6, 0.7, 0.1, 1, 0],
  ["Laranja lima crua", "Frutas", 46, 11.5, 1.1, 0.1, 1.8, 1],
  ["Laranja lima suco", "Frutas", 39, 9.2, 0.7, 0.1, 0.4, 0],
  ["Laranja pêra crua", "Frutas", 37, 8.9, 1, 0.1, 0.8, 0],
  ["Laranja pêra suco", "Frutas", 33, 7.6, 0.7, 0.1, 0, 0],
  ["Laranja valência crua", "Frutas", 46, 11.7, 0.8, 0.2, 1.7, 1],
  ["Laranja valência suco", "Frutas", 36, 8.6, 0.5, 0.1, 0.4, 0],
  ["Limão cravo suco", "Frutas", 14, 5.2, 0.3, 0, 0, 0],
  ["Limão galego suco", "Frutas", 22, 7.3, 0.6, 0.1, 0, 0],
  ["Limão tahiti cru", "Frutas", 32, 11.1, 0.9, 0.1, 1.2, 1],
  ["Maçã Argentina com casca crua", "Frutas", 63, 16.6, 0.2, 0.2, 2, 1],
  ["Maçã Fuji com casca crua", "Frutas", 56, 15.2, 0.3, 0, 1.3, 0],
  ["Macaúba crua", "Frutas", 404, 13.9, 2.1, 40.7, 13.4, 1],
  ["Mamão doce em calda drenado", "Frutas", 196, 54, 0.2, 0.1, 1.3, 3],
  ["Mamão Formosa cru", "Frutas", 45, 11.6, 0.8, 0.1, 1.8, 3],
  ["Mamão Papaia cru", "Frutas", 40, 10.4, 0.5, 0.1, 1, 2],
  ["Mamão verde doce em calda drenado", "Frutas", 209, 57.6, 0.3, 0.1, 1.2, 5],
  ["Manga Haden crua", "Frutas", 64, 16.7, 0.4, 0.3, 1.6, 1],
  ["Manga Palmer crua", "Frutas", 72, 19.4, 0.4, 0.2, 1.6, 2],
  ["Manga polpa congelada", "Frutas", 48, 12.5, 0.4, 0.2, 1.1, 7],
  ["Manga Tommy Atkins crua", "Frutas", 51, 12.8, 0.9, 0.2, 2.1, 0],
  ["Maracujá cru", "Frutas", 68, 12.3, 2, 2.1, 1.1, 2],
  ["Maracujá polpa congelada", "Frutas", 39, 9.6, 0.8, 0.2, 0.5, 8],
  ["Maracujá suco concentrado envasado", "Frutas", 42, 9.6, 0.8, 0.2, 0.4, 22],
  ["Melancia crua", "Frutas", 33, 8.1, 0.9, 0, 0.1, 0],
  ["Melão cru", "Frutas", 29, 7.5, 0.7, 0, 0.3, 11],
  ["Mexerica Murcote crua", "Frutas", 58, 14.9, 0.9, 0.1, 3.1, 1],
  ["Mexerica Rio crua", "Frutas", 37, 9.3, 0.7, 0.1, 2.7, 2],
  ["Morango cru", "Frutas", 30, 6.8, 0.9, 0.3, 1.7, 0],
  ["Nêspera crua", "Frutas", 43, 11.5, 0.3, 0, 3, 0],
  ["Pequi cru", "Frutas", 205, 13, 2.3, 18, 19, 0],
  ["Pêra Park crua", "Frutas", 61, 16.1, 0.2, 0.2, 3, 1],
  ["Pêra Williams crua", "Frutas", 53, 14, 0.6, 0.1, 3, 0],
  ["Pêssego Aurora cru", "Frutas", 36, 9.3, 0.8, 0, 1.4, 0],
  ["Pêssego enlatado em calda", "Frutas", 63, 16.9, 0.7, 0, 1, 3],
  ["Pinha crua", "Frutas", 88, 22.4, 1.5, 0.3, 3.4, 1],
  ["Pitanga crua", "Frutas", 41, 10.2, 0.9, 0.2, 3.2, 2],
  ["Pitanga polpa congelada", "Frutas", 19, 4.8, 0.3, 0.1, 0.7, 5],
  ["Romã crua", "Frutas", 56, 15.1, 0.4, 0, 0.4, 1],
  ["Tamarindo cru", "Frutas", 276, 72.5, 3.2, 0.5, 6.4, 0],
  ["Tangerina Poncã crua", "Frutas", 38, 9.6, 0.8, 0.1, 0.9, 0],
  ["Tangerina Poncã suco", "Frutas", 36, 8.8, 0.5, 0, 0, 0],
  ["Tucumã cru", "Frutas", 262, 26.5, 2.1, 19.1, 12.7, 4],
  ["Umbu cru", "Frutas", 37, 9.4, 0.8, 0, 2, 0],
  ["Umbu polpa congelada", "Frutas", 34, 8.8, 0.5, 0.1, 1.3, 6],
  ["Uva Itália crua", "Frutas", 53, 13.6, 0.7, 0.2, 0.9, 0],
  ["Uva Rubi crua", "Frutas", 49, 12.7, 0.6, 0.2, 0.9, 8],
  ["Uva suco concentrado envasado", "Frutas", 58, 14.7, 0, 0, 0.2, 10],
  ["Azeite de dendê", "Preparados", 884, 0, 0, 100, 0, 0],
  ["Azeite de oliva extra virgem", "Preparados", 884, 0, 0, 100, 0, 0],
  ["Manteiga com sal", "Preparados", 726, 0.1, 0.4, 82.4, 0, 579],
  ["Manteiga sem sal", "Preparados", 758, 0, 0.4, 86, 0, 4],
  ["Margarina com óleo hidrogenado com sal (65% de lipídeos)", "Preparados", 596, 0, 0, 67.4, 0, 894],
  ["Margarina com óleo hidrogenado sem sal (80% de lipídeos)", "Preparados", 723, 0, 0, 81.7, 0, 78],
  ["Margarina com óleo interesterificado com sal (65%de lipídeos)", "Preparados", 594, 0, 0, 67.2, 0, 561],
  ["Margarina com óleo interesterificado sem sal (65% de lipídeos)", "Preparados", 593, 0, 0, 67.1, 0, 33],
  ["Óleo de babaçu", "Preparados", 884, 0, 0, 100, 0, 0],
  ["Óleo de canola", "Preparados", 884, 0, 0, 100, 0, 0],
  ["Óleo de girassol", "Preparados", 884, 0, 0, 100, 0, 0],
  ["Óleo de milho", "Preparados", 884, 0, 0, 100, 0, 0],
  ["Óleo de pequi", "Preparados", 884, 0, 0, 100, 0, 0],
  ["Óleo de soja", "Preparados", 884, 0, 0, 100, 0, 0],
  ["Abadejo filé congelado assado", "Proteínas", 112, 0, 23.5, 1.2, 0, 334],
  ["Abadejo filé congelado cozido", "Proteínas", 91, 0, 19.3, 0.9, 0, 189],
  ["Abadejo filé congelado cru", "Proteínas", 59, 0, 13.1, 0.4, 0, 79],
  ["Abadejo filé congelado grelhado", "Proteínas", 130, 0, 27.6, 1.3, 0, 305],
  ["Atum conserva em óleo", "Proteínas", 166, 0, 26.2, 6, 0, 362],
  ["Atum fresco cru", "Proteínas", 118, 0, 25.7, 0.9, 0, 30],
  ["Bacalhau salgado cru", "Proteínas", 136, 0, 29, 1.3, 0, 13585],
  ["Bacalhau salgado refogado", "Proteínas", 140, 1.2, 24, 3.6, 0, 1256],
  ["Cação posta com farinha de trigo frita", "Proteínas", 208, 3.1, 25, 10, 0.5, 160],
  ["Cação posta cozida", "Proteínas", 116, 0, 25.6, 0.7, 0, 115],
  ["Cação posta crua", "Proteínas", 83, 0, 17.9, 0.8, 0, 176],
  ["Camarão Rio Grande grande cozido", "Proteínas", 90, 0, 19, 1, 0, 367],
  ["Camarão Rio Grande grande cru", "Proteínas", 47, 0, 10, 0.5, 0, 201],
  ["Camarão Sete Barbas sem cabeça com casca frito", "Proteínas", 231, 2.9, 18.4, 15.6, 0, 99],
  ["Caranguejo cozido", "Proteínas", 83, 0, 18.5, 0.4, 0, 360],
  ["Corimba cru", "Proteínas", 128, 0, 17.4, 6, 0, 47],
  ["Corimbatá assado", "Proteínas", 261, 0, 19.9, 19.6, 0, 40],
  ["Corimbatá cozido", "Proteínas", 239, 0, 20.1, 16.9, 0, 37],
  ["Corvina de água doce crua", "Proteínas", 101, 0, 18.9, 2.2, 0, 45],
  ["Corvina do mar crua", "Proteínas", 94, 0, 18.6, 1.6, 0, 68],
  ["Corvina grande assada", "Proteínas", 147, 0, 26.8, 3.6, 0, 85],
  ["Corvina grande cozida", "Proteínas", 100, 0, 23.4, 2.6, 0, 68],
  ["Dourada de água doce fresca", "Proteínas", 131, 0, 18.8, 5.6, 0, 40],
  ["Lambari congelado cru", "Proteínas", 131, 0, 16.8, 6.5, 0, 48],
  ["Lambari congelado frito", "Proteínas", 327, 0, 28.4, 22.8, 0, 65],
  ["Lambari fresco cru", "Proteínas", 152, 0, 15.7, 9.4, 0, 41],
  ["Manjuba com farinha de trigo frita", "Proteínas", 344, 10.2, 23.5, 22.6, 0.4, 37],
  ["Manjuba frita", "Proteínas", 349, 0, 30.1, 24.5, 0, 41],
  ["Merluza filé assado", "Proteínas", 122, 0, 26.6, 0.9, 0, 120],
  ["Merluza filé cru", "Proteínas", 89, 0, 16.6, 2, 0, 80],
  ["Merluza filé frito", "Proteínas", 192, 0, 26.9, 8.5, 0, 90],
  ["Pescada branca crua", "Proteínas", 111, 0, 16.3, 4.6, 0, 76],
  ["Pescada branca frita", "Proteínas", 223, 0, 27.4, 11.8, 0, 107],
  ["Pescada filé com farinha de trigo frito", "Proteínas", 283, 5, 21.4, 19.1, 0, 91],
  ["Pescada filé cru", "Proteínas", 107, 0, 16.7, 4, 0, 77],
  ["Pescada filé frito", "Proteínas", 154, 0, 28.6, 3.6, 0, 115],
  ["Pescada filé molho escabeche", "Proteínas", 142, 5, 11.8, 8, 0.8, 51],
  ["Pescadinha crua", "Proteínas", 76, 0, 15.5, 1.1, 0, 120],
  ["Pintado assado", "Proteínas", 192, 0, 36.5, 4, 0, 81],
  ["Pintado cru", "Proteínas", 91, 0, 18.6, 1.3, 0, 43],
  ["Pintado grelhado", "Proteínas", 152, 0, 30.8, 2.3, 0, 53],
  ["Porquinho cru", "Proteínas", 93, 0, 20.5, 0.6, 0, 67],
  ["Salmão filé com pele fresco grelhado", "Proteínas", 229, 0, 23.9, 14, 0, 85],
  ["Salmão sem pele fresco cru", "Proteínas", 170, 0, 19.3, 9.7, 0, 64],
  ["Salmão sem pele fresco grelhado", "Proteínas", 243, 0, 26.1, 14.5, 0, 96],
  ["Sardinha assada", "Proteínas", 164, 0, 32.2, 3, 0, 74],
  ["Sardinha conserva em óleo", "Proteínas", 285, 0, 15.9, 24, 0, 666],
  ["Sardinha frita", "Proteínas", 257, 0, 33.4, 12.7, 0, 60],
  ["Sardinha inteira crua", "Proteínas", 114, 0, 21.1, 2.7, 0, 60],
  ["Tucunaré filé congelado cru", "Proteínas", 88, 0, 18, 1.2, 0, 57],
  ["Apresuntado", "Proteínas", 129, 2.9, 13.5, 6.7, 0, 943],
  ["Caldo de carne tablete", "Proteínas", 241, 15.1, 7.8, 16.6, 0.6, 22180],
  ["Caldo de galinha tablete", "Proteínas", 251, 10.6, 6.3, 20.4, 11.8, 22300],
  ["Carne bovina acém moído cozido", "Proteínas", 212, 0, 26.7, 10.9, 0, 52],
  ["Carne bovina acém moído cru", "Proteínas", 137, 0, 19.4, 5.9, 0, 49],
  ["Carne bovina acém sem gordura cozido", "Proteínas", 215, 0, 27.3, 10.9, 0, 56],
  ["Carne bovina acém sem gordura cru", "Proteínas", 144, 0, 20.8, 6.1, 0, 50],
  ["Carne bovina almôndegas cruas", "Proteínas", 189, 9.8, 12.3, 11.2, 0, 621],
  ["Carne bovina almôndegas fritas", "Proteínas", 272, 14.3, 18.2, 15.8, 0, 1030],
  ["Carne bovina bucho cozido", "Proteínas", 133, 0, 21.6, 4.5, 0, 38],
  ["Carne bovina bucho cru", "Proteínas", 137, 0, 20.5, 5.5, 0, 45],
  ["Carne bovina capa de contra-filé com gordura crua", "Proteínas", 217, 0, 19.2, 15, 0, 58],
  ["Carne bovina capa de contra-filé com gordura grelhada", "Proteínas", 312, 0, 30.7, 20, 0, 81],
  ["Carne bovina capa de contra-filé sem gordura crua", "Proteínas", 131, 0, 21.5, 4.3, 0, 79],
  ["Carne bovina capa de contra-filé sem gordura grelhada", "Proteínas", 239, 0, 35.1, 10, 0, 83],
  ["Carne bovina charque cozido", "Proteínas", 263, 0, 36.4, 11.9, 0, 1443],
  ["Carne bovina charque cru", "Proteínas", 249, 0, 22.7, 16.8, 0, 5875],
  ["Carne bovina contra-filé à milanesa", "Proteínas", 352, 12.2, 20.6, 24, 0.4, 77],
  ["Carne bovina contra-filé de costela cru", "Proteínas", 202, 0, 19.8, 13.1, 0, 39],
  ["Carne bovina contra-filé de costela grelhado", "Proteínas", 275, 0, 29.9, 16.3, 0, 51],
  ["Carne bovina contra-filé com gordura cru", "Proteínas", 206, 0, 21.2, 12.8, 0, 44],
  ["Carne bovina contra-filé com gordura grelhado", "Proteínas", 278, 0, 32.4, 15.5, 0, 57],
  ["Carne bovina contra-filé sem gordura cru", "Proteínas", 157, 0, 24, 6, 0, 53],
  ["Carne bovina contra-filé sem gordura grelhado", "Proteínas", 194, 0, 35.9, 4.5, 0, 58],
  ["Carne bovina costela assada", "Proteínas", 373, 0, 28.8, 27.7, 0, 92],
  ["Carne bovina costela crua", "Proteínas", 358, 0, 16.7, 31.8, 0, 70],
  ["Carne bovina coxão duro sem gordura cozido", "Proteínas", 217, 0, 31.9, 8.9, 0, 41],
  ["Carne bovina coxão duro sem gordura cru", "Proteínas", 148, 0, 21.5, 6.2, 0, 49],
  ["Carne bovina coxão mole sem gordura cozido", "Proteínas", 219, 0, 32.4, 8.9, 0, 44],
  ["Carne bovina coxão mole sem gordura cru", "Proteínas", 169, 0, 21.2, 8.7, 0, 61],
  ["Carne bovina cupim assado", "Proteínas", 330, 0, 28.6, 23, 0, 72],
  ["Carne bovina cupim cru", "Proteínas", 221, 0, 19.5, 15.3, 0, 47],
  ["Carne bovina fígado cru", "Proteínas", 141, 1.1, 20.7, 5.4, 0, 76],
  ["Carne bovina fígado grelhado", "Proteínas", 225, 4.2, 29.9, 9, 0, 82],
  ["Carne bovina filé mingnon sem gordura cru", "Proteínas", 143, 0, 21.6, 5.6, 0, 49],
  ["Carne bovina filé mingnon sem gordura grelhado", "Proteínas", 220, 0, 32.8, 8.8, 0, 58],
  ["Carne bovina flanco sem gordura cozido", "Proteínas", 196, 0, 29.4, 7.8, 0, 42],
  ["Carne bovina flanco sem gordura cru", "Proteínas", 141, 0, 20, 6.2, 0, 54],
  ["Carne bovina fraldinha com gordura cozida", "Proteínas", 338, 0, 24.2, 26, 0, 39],
  ["Carne bovina fraldinha com gordura crua", "Proteínas", 221, 0, 17.6, 16.1, 0, 51],
  ["Carne bovina lagarto cozido", "Proteínas", 222, 0, 32.9, 9.1, 0, 48],
  ["Carne bovina lagarto cru", "Proteínas", 135, 0, 20.5, 5.2, 0, 54],
  ["Carne bovina língua cozida", "Proteínas", 315, 0, 21.4, 24.8, 0, 59],
  ["Carne bovina língua crua", "Proteínas", 215, 0, 17.1, 15.8, 0, 73],
  ["Carne bovina maminha crua", "Proteínas", 153, 0, 20.9, 7, 0, 37],
  ["Carne bovina maminha grelhada", "Proteínas", 153, 0, 30.7, 2.4, 0, 58],
  ["Carne bovina miolo de alcatra sem gordura cru", "Proteínas", 163, 0, 21.6, 7.8, 0, 43],
  ["Carne bovina miolo de alcatra sem gordura grelhado", "Proteínas", 241, 0, 31.9, 11.6, 0, 52],
  ["Carne bovina músculo sem gordura cozido", "Proteínas", 194, 0, 31.2, 6.7, 0, 62],
  ["Carne bovina músculo sem gordura cru", "Proteínas", 142, 0, 21.6, 5.5, 0, 66],
  ["Carne bovina paleta com gordura crua", "Proteínas", 159, 0, 21.4, 7.5, 0, 65],
  ["Carne bovina paleta sem gordura cozida", "Proteínas", 194, 0, 29.7, 7.4, 0, 58],
  ["Carne bovina paleta sem gordura crua", "Proteínas", 141, 0, 21, 5.7, 0, 66],
  ["Carne bovina patinho sem gordura cru", "Proteínas", 133, 0, 21.7, 4.5, 0, 49],
  ["Carne bovina patinho sem gordura grelhado", "Proteínas", 219, 0, 35.9, 7.3, 0, 60],
  ["Carne bovina peito sem gordura cozido", "Proteínas", 338, 0, 22.2, 27, 0, 56],
  ["Carne bovina peito sem gordura cru", "Proteínas", 259, 0, 17.6, 20.4, 0, 64],
  ["Carne bovina picanha com gordura crua", "Proteínas", 213, 0, 18.8, 14.7, 0, 38],
  ["Carne bovina picanha com gordura grelhada", "Proteínas", 289, 0, 26.4, 19.5, 0, 60],
  ["Carne bovina picanha sem gordura crua", "Proteínas", 134, 0, 21.3, 4.7, 0, 61],
  ["Carne bovina picanha sem gordura grelhada", "Proteínas", 238, 0, 31.9, 11.3, 0, 61],
  ["Carne bovina seca cozida", "Proteínas", 313, 0, 26.9, 21.9, 0, 1943],
  ["Carne bovina seca crua", "Proteínas", 313, 0, 19.7, 25.4, 0, 4440],
  ["Coxinha de frango frita", "Proteínas", 283, 34.5, 9.6, 11.8, 5, 532],
  ["Croquete de carne cru", "Proteínas", 246, 13.9, 12, 15.6, 0, 711],
  ["Croquete de carne frito", "Proteínas", 347, 18.1, 16.9, 22.7, 0, 916],
  ["Empada de frango pré-cozida assada", "Proteínas", 358, 47.5, 6.9, 15.6, 2.2, 525],
  ["Empada de frango pré-cozida", "Proteínas", 377, 35.5, 7.3, 22.9, 2.2, 771],
  ["Frango asa com pele crua", "Proteínas", 213, 0, 18.1, 15.1, 0, 96],
  ["Frango caipira inteiro com pele cozido", "Proteínas", 243, 0, 23.9, 15.6, 0, 56],
  ["Frango caipira inteiro sem pele cozido", "Proteínas", 196, 0, 29.6, 7.7, 0, 53],
  ["Frango coração cru", "Proteínas", 222, 0, 12.6, 18.6, 0, 95],
  ["Frango coração grelhado", "Proteínas", 207, 0.6, 22.4, 12.1, 0, 128],
  ["Frango coxa com pele assada", "Proteínas", 215, 0.1, 28.5, 10.4, 0, 95],
  ["Frango coxa com pele crua", "Proteínas", 161, 0, 17.1, 9.8, 0, 95],
  ["Frango coxa sem pele cozida", "Proteínas", 167, 0, 26.9, 5.8, 0, 64],
  ["Frango coxa sem pele crua", "Proteínas", 120, 0, 17.8, 4.9, 0, 98],
  ["Frango fígado cru", "Proteínas", 106, 0, 17.6, 3.5, 0, 82],
  ["Frango filé à milanesa", "Proteínas", 221, 7.5, 28.5, 7.8, 1.1, 122],
  ["Frango inteiro com pele cru", "Proteínas", 226, 0, 16.4, 17.3, 0, 63],
  ["Frango inteiro sem pele assado", "Proteínas", 187, 0, 28, 7.5, 0, 70],
  ["Frango inteiro sem pele cozido", "Proteínas", 170, 0, 25, 7.1, 0, 51],
  ["Frango inteiro sem pele cru", "Proteínas", 129, 0, 20.6, 4.6, 0, 73],
  ["Frango peito com pele assado", "Proteínas", 212, 0, 33.4, 7.6, 0, 56],
  ["Frango peito com pele cru", "Proteínas", 149, 0, 20.8, 6.7, 0, 62],
  ["Frango peito sem pele cozido", "Proteínas", 163, 0, 31.5, 3.2, 0, 36],
  ["Frango peito sem pele cru", "Proteínas", 119, 0, 21.5, 3, 0, 56],
  ["Frango peito sem pele grelhado", "Proteínas", 159, 0, 32, 2.5, 0, 50],
  ["Frango sobrecoxa com pele assada", "Proteínas", 260, 0, 28.7, 15.2, 0, 96],
  ["Frango sobrecoxa com pele crua", "Proteínas", 255, 0, 15.5, 20.9, 0, 68],
  ["Frango sobrecoxa sem pele assada", "Proteínas", 233, 0, 29.2, 12, 0, 106],
  ["Frango sobrecoxa sem pele crua", "Proteínas", 162, 0, 17.6, 9.6, 0, 80],
  ["Hambúrguer bovino cru", "Proteínas", 215, 4.2, 13.2, 16.2, 0, 869],
  ["Hambúrguer bovino frito", "Proteínas", 258, 6.3, 20, 17, 0, 1252],
  ["Hambúrguer bovino grelhado", "Proteínas", 210, 11.3, 13.2, 12.4, 0, 1090],
  ["Lingüiça frango crua", "Proteínas", 218, 0, 14.2, 17.4, 0, 1126],
  ["Lingüiça frango frita", "Proteínas", 245, 0, 18.3, 18.5, 0, 1374],
  ["Lingüiça frango grelhada", "Proteínas", 244, 0, 18.2, 18.4, 0, 1351],
  ["Lingüiça porco crua", "Proteínas", 227, 0, 16.1, 17.6, 0, 1176],
  ["Lingüiça porco frita", "Proteínas", 280, 0, 20.5, 21.3, 0, 1432],
  ["Lingüiça porco grelhada", "Proteínas", 296, 0, 23.2, 21.9, 0, 1456],
  ["Mortadela", "Proteínas", 269, 5.8, 12, 21.6, 0, 1212],
  ["Peru congelado assado", "Proteínas", 163, 0, 26.2, 5.7, 0, 628],
  ["Peru congelado cru", "Proteínas", 94, 0, 18.1, 1.8, 0, 711],
  ["Porco bisteca crua", "Proteínas", 164, 0, 21.5, 8, 0, 54],
  ["Porco bisteca frita", "Proteínas", 311, 0, 33.7, 18.5, 0, 63],
  ["Porco bisteca grelhada", "Proteínas", 280, 0, 28.9, 17.4, 0, 51],
  ["Porco costela assada", "Proteínas", 402, 0, 30.2, 30.3, 0, 63],
  ["Porco costela crua", "Proteínas", 256, 0, 18, 19.8, 0, 88],
  ["Porco lombo assado", "Proteínas", 210, 0, 35.7, 6.4, 0, 39],
  ["Porco lombo cru", "Proteínas", 176, 0, 22.6, 8.8, 0, 53],
  ["Porco orelha salgada crua", "Proteínas", 258, 0, 18.5, 19.9, 0, 616],
  ["Porco pernil assado", "Proteínas", 262, 0, 32.1, 13.9, 0, 62],
  ["Porco pernil cru", "Proteínas", 186, 0, 20.1, 11.1, 0, 102],
  ["Porco rabo salgado cru", "Proteínas", 377, 0, 15.6, 34.5, 0, 1158],
  ["Presunto com capa de gordura", "Proteínas", 128, 1.4, 14.4, 6.8, 0, 1021],
  ["Presunto sem capa de gordura", "Proteínas", 94, 2.1, 14.3, 2.7, 0, 1039],
  ["Quibe assado", "Proteínas", 136, 12.9, 14.6, 2.7, 1.9, 40],
  ["Quibe cru", "Proteínas", 109, 10.8, 12.4, 1.7, 1.6, 39],
  ["Quibe frito", "Proteínas", 254, 12.3, 14.9, 15.8, 0, 836],
  ["Salame", "Proteínas", 398, 2.9, 25.8, 30.6, 0, 1574],
  ["Toucinho cru", "Proteínas", 593, 0, 11.5, 60.3, 0, 50],
  ["Toucinho frito", "Proteínas", 697, 0, 27.3, 64.3, 0, 125],
  ["Bebida láctea pêssego", "Laticínios", 55, 7.6, 2.1, 1.9, 0.3, 46],
  ["Creme de Leite", "Laticínios", 221, 4.5, 1.5, 22.5, 0, 52],
  ["Iogurte natural", "Laticínios", 51, 1.9, 4.1, 3, 0, 52],
  ["Iogurte natural desnatado", "Laticínios", 41, 5.8, 3.8, 0.3, 0, 60],
  ["Iogurte sabor abacaxi", "Laticínios", 0, 0, 0, 0, 0, 0],
  ["Iogurte sabor morango", "Laticínios", 70, 9.7, 2.7, 2.3, 0.2, 38],
  ["Iogurte sabor pêssego", "Laticínios", 68, 9.4, 2.5, 2.3, 0.7, 37],
  ["Leite condensado", "Laticínios", 313, 57, 7.7, 6.7, 0, 94],
  ["Leite de cabra", "Laticínios", 66, 5.2, 3.1, 3.8, 0, 74],
  ["Leite de vaca achocolatado", "Laticínios", 83, 14.2, 2.1, 2.2, 0.6, 72],
  ["Leite de vaca desnatado pó", "Laticínios", 362, 53, 34.7, 0.9, 0, 432],
  ["Leite de vaca desnatado UHT", "Laticínios", 0, 0, 0, 0, 0, 51],
  ["Leite de vaca integral", "Laticínios", 0, 0, 0, 0, 0, 64],
  ["Leite de vaca integral pó", "Laticínios", 497, 39.2, 25.4, 26.9, 0, 323],
  ["Leite fermentado", "Laticínios", 70, 15.7, 1.9, 0.1, 0, 33],
  ["Queijo minas frescal", "Laticínios", 264, 3.2, 17.4, 20.2, 0, 31],
  ["Queijo minas meia cura", "Laticínios", 321, 3.6, 21.2, 24.6, 0, 501],
  ["Queijo mozarela", "Laticínios", 330, 3, 22.6, 25.2, 0, 581],
  ["Queijo parmesão", "Laticínios", 453, 1.7, 35.6, 33.5, 0, 1844],
  ["Queijo pasteurizado", "Laticínios", 303, 5.7, 9.4, 27.4, 0, 780],
  ["Queijo petit suisse morango", "Laticínios", 121, 18.5, 5.8, 2.8, 0, 412],
  ["Queijo prato", "Laticínios", 360, 1.9, 22.7, 29.1, 0, 580],
  ["Queijo requeijão cremoso", "Laticínios", 257, 2.4, 9.6, 23.4, 0, 558],
  ["Queijo ricota", "Laticínios", 140, 3.8, 12.6, 8.1, 0, 283],
  ["Bebida isotônica sabores variados", "Bebidas", 26, 6.4, 0, 0, 0, 44],
  ["Café infusão 10%", "Bebidas", 9, 1.5, 0.7, 0.1, 0, 1],
  ["Cana aguardente 1", "Bebidas", 216, 0, 0, 0, 0, 3],
  ["Cana caldo de", "Bebidas", 65, 18.2, 0, 0, 0.1, 0],
  ["Cerveja pilsen 2", "Bebidas", 41, 3.3, 0.6, 0, 0, 4],
  ["Chá erva-doce infusão 5%", "Bebidas", 1, 0.4, 0, 0, 0, 1],
  ["Chá mate infusão 5%", "Bebidas", 3, 0.6, 0, 0.1, 0, 0],
  ["Chá preto infusão 5%", "Bebidas", 2, 0.6, 0, 0, 0, 0],
  ["Coco água de", "Bebidas", 22, 5.3, 0, 0, 0.1, 2],
  ["Refrigerante tipo água tônica", "Bebidas", 31, 8, 0, 0, 0, 8],
  ["Refrigerante tipo cola", "Bebidas", 34, 8.7, 0, 0, 0, 7],
  ["Refrigerante tipo guaraná", "Bebidas", 39, 10, 0, 0, 0, 9],
  ["Refrigerante tipo laranja", "Bebidas", 46, 11.8, 0, 0, 0, 9],
  ["Refrigerante tipo limão", "Bebidas", 40, 10.3, 0, 0, 0, 9],
  ["Omelete de queijo", "Proteínas", 268, 0.4, 15.6, 22, 0, 216],
  ["Ovo de codorna inteiro cru", "Proteínas", 177, 0.8, 13.7, 12.7, 0, 129],
  ["Ovo de galinha clara cozida/10minutos", "Proteínas", 59, 0, 13.4, 0.1, 0, 181],
  ["Ovo de galinha gema cozida/10minutos", "Proteínas", 353, 1.6, 15.9, 30.8, 0, 45],
  ["Ovo de galinha inteiro cozido/10minutos", "Proteínas", 146, 0.6, 13.3, 9.5, 0, 146],
  ["Ovo de galinha inteiro cru", "Proteínas", 143, 1.6, 13, 8.9, 0, 168],
  ["Ovo de galinha inteiro frito", "Proteínas", 240, 1.2, 15.6, 18.6, 0, 166],
  ["Achocolatado pó", "Preparados", 401, 91.2, 4.2, 2.2, 3.9, 65],
  ["Açúcar cristal", "Preparados", 387, 99.6, 0.3, 0, 0, 0],
  ["Açúcar mascavo", "Preparados", 369, 94.5, 0.8, 0.1, 0, 25],
  ["Açúcar refinado", "Preparados", 387, 99.5, 0.3, 0, 0, 12],
  ["Chocolate ao leite", "Preparados", 540, 59.6, 7.2, 30.3, 2.2, 77],
  ["Chocolate ao leite com castanha do Pará", "Preparados", 559, 55.4, 7.4, 34.2, 2.5, 64],
  ["Chocolate ao leite dietético", "Preparados", 557, 56.3, 6.9, 33.8, 2.8, 85],
  ["Chocolate meio amargo", "Preparados", 475, 62.4, 4.9, 29.9, 4.9, 9],
  ["Cocada branca", "Preparados", 449, 81.4, 1.1, 13.6, 3.6, 29],
  ["Doce de abóbora cremoso", "Preparados", 199, 54.6, 0.9, 0.2, 2.3, 0],
  ["Doce de leite cremoso", "Preparados", 306, 59.5, 5.5, 6, 0, 120],
  ["Geléia mocotó natural", "Preparados", 106, 24.2, 2.1, 0.1, 0, 43],
  ["Glicose de milho", "Preparados", 292, 79.4, 0, 0, 0, 59],
  ["Maria mole", "Preparados", 301, 73.6, 3.8, 0.2, 0.7, 15],
  ["Maria mole coco queimado", "Preparados", 307, 75.1, 3.9, 0.1, 0.6, 14],
  ["Marmelada", "Preparados", 257, 70.8, 0.4, 0.1, 4.1, 11],
  ["Mel de abelha", "Preparados", 309, 84, 0, 0, 0, 6],
  ["Melado", "Preparados", 297, 76.6, 0, 0, 0, 4],
  ["Quindim", "Preparados", 411, 46.3, 4.7, 24.4, 3.2, 27],
  ["Rapadura", "Preparados", 352, 90.8, 1, 0.1, 0, 22],
  ["Café pó torrado", "Preparados", 419, 65.8, 14.7, 11.9, 51.2, 1],
  ["Capuccino pó", "Preparados", 417, 73.6, 11.3, 8.6, 2.4, 382],
  ["Fermento em pó químico", "Preparados", 90, 43.9, 0.5, 0.1, 0, 10052],
  ["Fermento biológico levedura tablete", "Preparados", 90, 7.7, 17, 1.5, 4.2, 40],
  ["Gelatina sabores variados pó", "Preparados", 380, 89.2, 8.9, 0, 0, 235],
  ["Sal dietético", "Preparados", 0, 0, 0, 0, 0, 23432],
  ["Sal grosso", "Preparados", 0, 0, 0, 0, 0, 39943],
  ["Shoyu", "Preparados", 61, 11.6, 3.3, 0.3, 0, 5024],
  ["Tempero a base de sal", "Preparados", 21, 2.1, 2.7, 0.3, 0.6, 32560],
  ["Azeitona preta conserva", "Preparados", 194, 5.5, 1.2, 20.3, 4.6, 1567],
  ["Azeitona verde conserva", "Preparados", 137, 4.1, 0.9, 14.2, 3.8, 1347],
  ["Chantilly spray com gordura vegetal", "Preparados", 315, 16.9, 0.5, 27.3, 0, 110],
  ["Leite de coco", "Preparados", 166, 2.2, 1, 18.4, 0.7, 44],
  ["Maionese tradicional com ovos", "Preparados", 302, 7.9, 0.6, 30.5, 0, 787],
  ["Acarajé", "Preparados", 289, 19.1, 8.3, 19.9, 9.4, 305],
  ["Arroz carreteiro", "Preparados", 154, 11.6, 10.8, 7.1, 1.5, 1622],
  ["Baião de dois arroz e feijão-de-corda", "Preparados", 136, 20.4, 6.2, 3.2, 5.1, 93],
  ["Barreado", "Preparados", 165, 0.2, 18.3, 9.5, 0.1, 48],
  ["Bife à cavalo com contra filé", "Preparados", 291, 0, 23.7, 21.1, 0, 83],
  ["Bolinho de arroz", "Preparados", 274, 41.7, 8, 8.3, 2.7, 59],
  ["Camarão à baiana", "Preparados", 101, 3.2, 7.9, 6, 0.4, 85],
  ["Charuto de repolho", "Preparados", 78, 10.1, 6.8, 1.1, 1.5, 12],
  ["Cuscuz de milho cozido com sal", "Preparados", 113, 25.3, 2.2, 0.7, 2.1, 248],
  ["Cuscuz paulista", "Preparados", 142, 22.5, 2.6, 4.6, 2.4, 236],
  ["Cuxá molho", "Preparados", 80, 5.7, 5.6, 3.6, 3, 1344],
  ["Dobradinha", "Preparados", 125, 0, 19.8, 4.4, 0, 29],
  ["Estrogonofe de carne", "Preparados", 173, 3, 15, 10.8, 0, 123],
  ["Estrogonofe de frango", "Preparados", 157, 2.6, 17.6, 8, 0, 99],
  ["Feijão tropeiro mineiro", "Preparados", 152, 19.6, 10.2, 6.8, 3.6, 365],
  ["Feijoada", "Preparados", 117, 11.6, 8.7, 6.5, 5.1, 278],
  ["Frango com açafrão", "Preparados", 113, 4.1, 9.7, 6.2, 0.2, 29],
  ["Macarrão molho bolognesa", "Preparados", 120, 22.5, 4.9, 0.9, 0.8, 9],
  ["Maniçoba", "Preparados", 134, 3.4, 10, 8.7, 2.2, 407],
  ["Quibebe", "Preparados", 86, 6.6, 8.6, 2.7, 1.7, 247],
  ["Salada de legumes com maionese", "Preparados", 96, 8.9, 1.1, 7, 2.2, 228],
  ["Salada de legumes cozida no vapor", "Preparados", 35, 7.1, 2, 0.3, 2.5, 3],
  ["Salpicão de frango", "Preparados", 148, 4.6, 13.9, 7.8, 0.4, 248],
  ["Sarapatel", "Preparados", 123, 1.1, 18.5, 4.4, 0, 216],
  ["Tabule", "Preparados", 57, 10.6, 2, 1.2, 2.1, 1],
  ["Tacacá", "Preparados", 47, 3.4, 7, 0.4, 0.2, 1349],
  ["Tapioca com manteiga", "Preparados", 348, 63.6, 0.1, 10.9, 0, 158],
  ["Tucupi com pimenta-de-cheiro", "Preparados", 27, 4.7, 2.1, 0.3, 0.2, 5],
  ["Vaca atolada", "Preparados", 145, 10.1, 5.1, 9.3, 2.3, 26],
  ["Vatapá", "Preparados", 255, 9.7, 6, 23.2, 1.7, 880],
  ["Virado à paulista", "Preparados", 307, 14.1, 10.2, 25.6, 2.2, 346],
  ["Yakisoba", "Preparados", 113, 18.3, 7.5, 2.6, 1.1, 794],
  ["Amendoim grão cru", "Cereais", 544, 20.3, 27.2, 43.9, 8, 0],
  ["Amendoim torrado salgado", "Cereais", 606, 18.7, 22.5, 54, 7.8, 376],
  ["Ervilha em vagem", "Cereais", 88, 14.2, 7.5, 0.5, 9.7, 0],
  ["Ervilha enlatada drenada", "Cereais", 74, 13.4, 4.6, 0.4, 5.1, 372],
  ["Feijão carioca cozido", "Cereais", 76, 13.6, 4.8, 0.5, 8.5, 2],
  ["Feijão carioca cru", "Cereais", 329, 61.2, 20, 1.3, 18.4, 0],
  ["Feijão fradinho cozido", "Cereais", 78, 13.5, 5.1, 0.6, 7.5, 1],
  ["Feijão fradinho cru", "Cereais", 339, 61.2, 20.2, 2.4, 23.6, 10],
  ["Feijão jalo cozido", "Cereais", 93, 16.5, 6.1, 0.5, 13.9, 1],
  ["Feijão jalo cru", "Cereais", 328, 61.5, 20.1, 0.9, 30.3, 25],
  ["Feijão preto cozido", "Cereais", 77, 14, 4.5, 0.5, 8.4, 2],
  ["Feijão preto cru", "Cereais", 324, 58.8, 21.3, 1.2, 21.8, 0],
  ["Feijão rajado cozido", "Cereais", 85, 15.3, 5.5, 0.4, 9.3, 1],
  ["Feijão rajado cru", "Cereais", 326, 62.9, 17.3, 1.2, 24, 14],
  ["Feijão rosinha cozido", "Cereais", 68, 11.8, 4.5, 0.5, 4.8, 2],
  ["Feijão rosinha cru", "Cereais", 337, 62.2, 20.9, 1.3, 20.6, 24],
  ["Feijão roxo cozido", "Cereais", 77, 12.9, 5.7, 0.5, 11.5, 1],
  ["Feijão roxo cru", "Cereais", 331, 60, 22.2, 1.2, 33.8, 10],
  ["Grão-de-bico cru", "Cereais", 355, 57.9, 21.2, 5.4, 12.4, 5],
  ["Guandu cru", "Cereais", 344, 64, 19, 2.1, 21.3, 2],
  ["Lentilha cozida", "Cereais", 93, 16.3, 6.3, 0.5, 7.9, 1],
  ["Lentilha crua", "Cereais", 339, 62, 23.2, 0.8, 16.9, 0],
  ["Paçoca amendoim", "Cereais", 487, 52.4, 16, 26.1, 7.3, 167],
  ["Pé-de-moleque amendoim", "Cereais", 503, 54.7, 13.2, 28, 3.4, 16],
  ["Soja farinha", "Cereais", 404, 38.4, 36, 14.6, 20.2, 6],
  ["Soja extrato solúvel natural fluido", "Cereais", 39, 4.3, 2.4, 1.6, 0.4, 57],
  ["Soja extrato solúvel pó", "Cereais", 459, 28.5, 35.7, 26.2, 7.3, 83],
  ["Soja queijo (tofu)", "Cereais", 64, 2.1, 6.6, 4, 0.8, 1],
  ["Tremoço cru", "Cereais", 381, 43.8, 33.6, 10.3, 32.3, 3],
  ["Tremoço em conserva", "Cereais", 121, 12.4, 11.1, 3.8, 14.4, 1809],
  ["Amêndoa torrada salgada", "Preparados", 581, 29.5, 18.6, 47.3, 11.6, 279],
  ["Castanha-de-caju torrada salgada", "Preparados", 570, 29.1, 18.5, 46.3, 3.7, 125],
  ["Castanha-do-Brasil crua", "Preparados", 643, 15.1, 14.5, 63.5, 7.9, 1],
  ["Coco cru", "Preparados", 406, 10.4, 3.7, 42, 5.4, 15],
  ["Coco verde cru", "Preparados", 0, 0, 0, 0, 0, 0],
  ["Farinha de mesocarpo de babaçu crua", "Preparados", 329, 79.2, 1.4, 0.2, 17.9, 12],
  ["Gergelim semente", "Preparados", 584, 21.6, 21.2, 50.4, 11.9, 3],
  ["Linhaça semente", "Preparados", 495, 43.3, 14.1, 32.3, 33.5, 9],
  ["Pinhão cozido", "Preparados", 174, 43.9, 3, 0.7, 15.6, 1],
  ["Pupunha cozida", "Preparados", 219, 29.6, 2.5, 12.8, 4.3, 1],
  ["Noz crua", "Preparados", 620, 18.4, 14, 59.4, 7.2, 5],
];

/**
 * Porções caseiras (POF/IBGE) por slug do alimento, só nos casamentos
 * inequívocos entre POF e TACO. Os demais recebem porções usuais por
 * categoria em foods.ts. Valores aproximados, como toda medida caseira.
 */
export const TACO_PORTIONS: Record<string, { label: string; grams: number }[]> = {
  "grao-de-bico-cru": [
    {
      "label": "1 colher de sopa",
      "grams": 22
    },
    {
      "label": "1 pegador",
      "grams": 22
    },
    {
      "label": "1 porção",
      "grams": 36
    }
  ],
  "inhame-cru": [
    {
      "label": "1 colher de sopa",
      "grams": 35
    },
    {
      "label": "1 fatia",
      "grams": 60
    },
    {
      "label": "1 colher de servir",
      "grams": 62
    }
  ],
  "rabanete-cru": [
    {
      "label": "1 fatia",
      "grams": 4
    },
    {
      "label": "1 colher de sopa",
      "grams": 11
    },
    {
      "label": "1 pegador",
      "grams": 11
    }
  ],
  "nabo-cru": [
    {
      "label": "1 porção",
      "grams": 30
    }
  ],
  "creme-de-arroz-po": [
    {
      "label": "1 concha",
      "grams": 110
    },
    {
      "label": "1 xícara",
      "grams": 115
    },
    {
      "label": "1 prato raso",
      "grams": 195
    }
  ],
  "creme-de-milho-po": [
    {
      "label": "1 colher de sopa",
      "grams": 33
    },
    {
      "label": "1 colher de servir",
      "grams": 67
    },
    {
      "label": "1 concha",
      "grams": 110
    }
  ],
  "pinhao-cozido": [
    {
      "label": "1 unidade",
      "grams": 4
    }
  ],
  "castanha-de-caju-torrada-salgada": [
    {
      "label": "1 unidade",
      "grams": 3
    },
    {
      "label": "1 porção",
      "grams": 10
    },
    {
      "label": "1 concha",
      "grams": 40
    }
  ],
  "tucuma-cru": [
    {
      "label": "1 unidade",
      "grams": 12
    }
  ],
  "noz-crua": [
    {
      "label": "1 unidade",
      "grams": 5
    },
    {
      "label": "1 porção",
      "grams": 25
    },
    {
      "label": "1 punhado",
      "grams": 40
    }
  ],
  "pupunha-cozida": [
    {
      "label": "1 unidade",
      "grams": 23
    },
    {
      "label": "1 porção",
      "grams": 45
    }
  ],
  "chicoria-crua": [
    {
      "label": "1 folha",
      "grams": 12
    },
    {
      "label": "1 prato raso",
      "grams": 24
    },
    {
      "label": "1 porção",
      "grams": 42
    }
  ],
  "mostarda-folha-crua": [
    {
      "label": "1 folha",
      "grams": 10
    },
    {
      "label": "1 porção",
      "grams": 42
    },
    {
      "label": "1 colher de sopa",
      "grams": 45
    }
  ],
  "cebolinha-crua": [
    {
      "label": "1 colher de sopa",
      "grams": 2
    }
  ],
  "agriao-cru": [
    {
      "label": "1 folha",
      "grams": 5
    },
    {
      "label": "1 colher de sopa",
      "grams": 7
    },
    {
      "label": "1 pegador",
      "grams": 7
    }
  ],
  "taioba-crua": [
    {
      "label": "1 colher de sopa",
      "grams": 20
    },
    {
      "label": "1 pegador",
      "grams": 23
    },
    {
      "label": "1 porção",
      "grams": 42
    }
  ],
  "acelga-crua": [
    {
      "label": "1 colher de sopa",
      "grams": 6
    },
    {
      "label": "1 pegador",
      "grams": 6
    },
    {
      "label": "1 colher de servir",
      "grams": 10
    }
  ],
  "serralha-crua": [
    {
      "label": "1 colher de sopa",
      "grams": 25
    },
    {
      "label": "1 porção",
      "grams": 67
    }
  ],
  "caruru-cru": [
    {
      "label": "1 colher de sopa",
      "grams": 40
    },
    {
      "label": "1 colher de servir",
      "grams": 42
    },
    {
      "label": "1 prato fundo",
      "grams": 80
    }
  ],
  "cuxa-molho": [
    {
      "label": "1 colher de sopa",
      "grams": 20
    },
    {
      "label": "1 colher de servir",
      "grams": 42
    },
    {
      "label": "1 porção",
      "grams": 42
    }
  ],
  "rucula-crua": [
    {
      "label": "1 folha",
      "grams": 6
    },
    {
      "label": "1 colher de sopa",
      "grams": 8
    },
    {
      "label": "1 pegador",
      "grams": 8
    }
  ],
  "pepino-cru": [
    {
      "label": "1 fatia",
      "grams": 3
    },
    {
      "label": "1 colher de sopa",
      "grams": 18
    },
    {
      "label": "1 pegador",
      "grams": 18
    }
  ],
  "jilo-cru": [
    {
      "label": "1 fatia",
      "grams": 13
    },
    {
      "label": "1 unidade",
      "grams": 26
    },
    {
      "label": "1 porção",
      "grams": 40
    }
  ],
  "maxixe-cru": [
    {
      "label": "1 unidade",
      "grams": 25
    },
    {
      "label": "1 colher de sopa",
      "grams": 40
    },
    {
      "label": "1 pegador",
      "grams": 40
    }
  ],
  "quiabo-cru": [
    {
      "label": "1 unidade",
      "grams": 18
    },
    {
      "label": "1 colher de sopa",
      "grams": 40
    },
    {
      "label": "1 porção",
      "grams": 52
    }
  ],
  "vagem-crua": [
    {
      "label": "1 colher de sopa",
      "grams": 20
    },
    {
      "label": "1 pegador",
      "grams": 20
    },
    {
      "label": "1 porção",
      "grams": 44
    }
  ],
  "cebola-crua": [
    {
      "label": "1 fatia",
      "grams": 6
    },
    {
      "label": "1 colher de sopa",
      "grams": 10
    },
    {
      "label": "1 pegador",
      "grams": 10
    }
  ],
  "alho-cru": [
    {
      "label": "1 unidade",
      "grams": 4
    }
  ],
  "alho-poro-cru": [
    {
      "label": "1 porção",
      "grams": 15
    }
  ],
  "abacate-cru": [
    {
      "label": "1 colher de sopa",
      "grams": 45
    },
    {
      "label": "1 porção",
      "grams": 45
    },
    {
      "label": "1 fatia",
      "grams": 90
    }
  ],
  "caqui-chocolate-cru": [
    {
      "label": "1 fatia",
      "grams": 28
    },
    {
      "label": "1 unidade",
      "grams": 110
    }
  ],
  "melancia-crua": [
    {
      "label": "1 copo americano",
      "grams": 63
    },
    {
      "label": "1 copo",
      "grams": 100
    },
    {
      "label": "1 fatia",
      "grams": 200
    }
  ],
  "melao-cru": [
    {
      "label": "1 fatia",
      "grams": 90
    },
    {
      "label": "1 porção",
      "grams": 230
    }
  ],
  "pinha-crua": [
    {
      "label": "1 unidade",
      "grams": 60
    }
  ],
  "jaca-crua": [
    {
      "label": "1 copo",
      "grams": 100
    },
    {
      "label": "1 porção",
      "grams": 132
    }
  ],
  "caja-manga-cru": [
    {
      "label": "1 unidade",
      "grams": 55
    },
    {
      "label": "1 copo americano",
      "grams": 63
    },
    {
      "label": "1 copo",
      "grams": 100
    }
  ],
  "carambola-crua": [
    {
      "label": "1 copo americano",
      "grams": 63
    },
    {
      "label": "1 unidade",
      "grams": 75
    },
    {
      "label": "1 copo",
      "grams": 100
    }
  ],
  "morango-cru": [
    {
      "label": "1 unidade",
      "grams": 12
    },
    {
      "label": "1 copo americano",
      "grams": 63
    },
    {
      "label": "1 porção",
      "grams": 120
    }
  ],
  "jambo-cru": [
    {
      "label": "1 unidade",
      "grams": 40
    }
  ],
  "atemoia-crua": [
    {
      "label": "1 unidade",
      "grams": 227
    }
  ],
  "nespera-crua": [
    {
      "label": "1 unidade",
      "grams": 27
    }
  ],
  "fruta-pao-crua": [
    {
      "label": "1 porção",
      "grams": 35
    },
    {
      "label": "1 concha",
      "grams": 70
    },
    {
      "label": "1 fatia",
      "grams": 70
    }
  ],
  "tamarindo-cru": [
    {
      "label": "1 unidade",
      "grams": 8
    },
    {
      "label": "1 porção",
      "grams": 25
    },
    {
      "label": "1 copo americano",
      "grams": 63
    }
  ],
  "cacau-cru": [
    {
      "label": "1 unidade",
      "grams": 91
    },
    {
      "label": "1 copo",
      "grams": 100
    }
  ],
  "pequi-cru": [
    {
      "label": "1 unidade",
      "grams": 4
    }
  ],
  "ciriguela-crua": [
    {
      "label": "1 unidade",
      "grams": 10
    },
    {
      "label": "1 porção",
      "grams": 50
    },
    {
      "label": "1 copo",
      "grams": 100
    }
  ],
  "roma-crua": [
    {
      "label": "1 unidade",
      "grams": 70
    }
  ],
  "kiwi-cru": [
    {
      "label": "1 copo americano",
      "grams": 63
    },
    {
      "label": "1 unidade",
      "grams": 94
    }
  ],
  "abiu-cru": [
    {
      "label": "1 unidade",
      "grams": 50
    }
  ],
  "jurubeba-crua": [
    {
      "label": "1 unidade",
      "grams": 10
    }
  ],
  "jamelao-cru": [
    {
      "label": "1 unidade",
      "grams": 5
    }
  ],
  "rapadura": [
    {
      "label": "1 porção",
      "grams": 27
    }
  ],
  "marmelada": [
    {
      "label": "1 porção",
      "grams": 45
    },
    {
      "label": "1 fatia",
      "grams": 60
    }
  ],
  "melado": [
    {
      "label": "1 colher de sopa",
      "grams": 15
    },
    {
      "label": "1 copo americano",
      "grams": 150
    }
  ],
  "mel-de-abelha": [
    {
      "label": "1 colher de sopa",
      "grams": 15
    },
    {
      "label": "1 colher de servir",
      "grams": 30
    },
    {
      "label": "1 porção",
      "grams": 38
    }
  ],
  "pe-de-moleque-amendoim": [
    {
      "label": "1 unidade",
      "grams": 17
    },
    {
      "label": "1 porção",
      "grams": 40
    }
  ],
  "pacoca-amendoim": [
    {
      "label": "1 unidade",
      "grams": 30
    },
    {
      "label": "1 porção",
      "grams": 32
    },
    {
      "label": "1 colher de sopa",
      "grams": 50
    }
  ],
  "quindim": [
    {
      "label": "1 unidade",
      "grams": 35
    }
  ],
  "pamonha-barra-para-cozimento-pre-cozida": [
    {
      "label": "1 fatia",
      "grams": 40
    },
    {
      "label": "1 unidade",
      "grams": 160
    }
  ],
  "coentro-folhas-desidratadas": [
    {
      "label": "1 colher de sopa",
      "grams": 8
    }
  ],
  "maionese-tradicional-com-ovos": [
    {
      "label": "1 porção",
      "grams": 4
    },
    {
      "label": "1 colher de sopa",
      "grams": 27
    },
    {
      "label": "1 colher de servir",
      "grams": 50
    }
  ],
  "caranguejo-cozido": [
    {
      "label": "1 unidade",
      "grams": 20
    },
    {
      "label": "1 porção",
      "grams": 45
    }
  ],
  "feijoada": [
    {
      "label": "1 colher de sopa",
      "grams": 35
    },
    {
      "label": "1 colher de servir",
      "grams": 70
    },
    {
      "label": "1 porção",
      "grams": 120
    }
  ],
  "creme-de-leite": [
    {
      "label": "1 colher de sopa",
      "grams": 15
    },
    {
      "label": "1 colher de servir",
      "grams": 30
    },
    {
      "label": "1 copo americano",
      "grams": 150
    }
  ],
  "chantilly-spray-com-gordura-vegetal": [
    {
      "label": "1 colher de sopa",
      "grams": 25
    },
    {
      "label": "1 porção",
      "grams": 30
    }
  ],
  "bebida-lactea-pessego": [
    {
      "label": "1 copo americano",
      "grams": 150
    },
    {
      "label": "1 copo",
      "grams": 240
    }
  ],
  "mortadela": [
    {
      "label": "1 fatia",
      "grams": 15
    },
    {
      "label": "1 porção",
      "grams": 62
    }
  ],
  "salame": [
    {
      "label": "1 fatia",
      "grams": 20
    },
    {
      "label": "1 porção",
      "grams": 62
    }
  ],
  "apresuntado": [
    {
      "label": "1 fatia",
      "grams": 15
    }
  ],
  "cerveja-pilsen-2": [
    {
      "label": "1 copo americano",
      "grams": 150
    },
    {
      "label": "1 copo",
      "grams": 240
    }
  ],
  "empada-de-frango-pre-cozida": [
    {
      "label": "1 unidade",
      "grams": 55
    },
    {
      "label": "1 fatia",
      "grams": 110
    }
  ],
  "acaraje": [
    {
      "label": "1 unidade",
      "grams": 100
    }
  ],
  "polenta-pre-cozida": [
    {
      "label": "1 colher de sopa",
      "grams": 35
    },
    {
      "label": "1 pegador",
      "grams": 35
    },
    {
      "label": "1 colher de servir",
      "grams": 60
    }
  ],
  "nhoque-batata-cozido": [
    {
      "label": "1 colher de sopa",
      "grams": 30
    },
    {
      "label": "1 colher de servir",
      "grams": 70
    },
    {
      "label": "1 concha",
      "grams": 100
    }
  ],
  "vatapa": [
    {
      "label": "1 colher de sopa",
      "grams": 25
    },
    {
      "label": "1 porção",
      "grams": 50
    },
    {
      "label": "1 colher de servir",
      "grams": 77
    }
  ],
  "caldo-de-carne-tablete": [
    {
      "label": "1 colher de sopa",
      "grams": 20
    },
    {
      "label": "1 colher de servir",
      "grams": 40
    },
    {
      "label": "1 concha",
      "grams": 130
    }
  ],
  "baiao-de-dois-arroz-e-feijao-de-corda": [
    {
      "label": "1 colher de sopa",
      "grams": 21
    },
    {
      "label": "1 porção",
      "grams": 42
    },
    {
      "label": "1 colher de servir",
      "grams": 55
    }
  ],
  "salpicao-de-frango": [
    {
      "label": "1 colher de sopa",
      "grams": 25
    },
    {
      "label": "1 pegador",
      "grams": 25
    },
    {
      "label": "1 colher de servir",
      "grams": 40
    }
  ],
  "omelete-de-queijo": [
    {
      "label": "1 fatia",
      "grams": 10
    },
    {
      "label": "1 colher de sopa",
      "grams": 15
    },
    {
      "label": "1 colher de servir",
      "grams": 45
    }
  ],
  "quibebe": [
    {
      "label": "1 colher de sopa",
      "grams": 35
    },
    {
      "label": "1 colher de servir",
      "grams": 100
    },
    {
      "label": "1 concha",
      "grams": 100
    }
  ],
  "manicoba": [
    {
      "label": "1 colher de servir",
      "grams": 70
    },
    {
      "label": "1 concha",
      "grams": 225
    }
  ],
  "vaca-atolada": [
    {
      "label": "1 colher de servir",
      "grams": 40
    },
    {
      "label": "1 concha",
      "grams": 130
    },
    {
      "label": "1 prato fundo",
      "grams": 520
    }
  ],
  "arroz-carreteiro": [
    {
      "label": "1 colher de sopa",
      "grams": 30
    },
    {
      "label": "1 colher de servir",
      "grams": 60
    },
    {
      "label": "1 escumadeira",
      "grams": 60
    }
  ]
};
