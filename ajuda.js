/* "Como usar": ajuda minimizada no topo de cada tela e dos formulários principais.
   Cada item: [para que serve, [[o que dá para fazer, como], ...], dica]. Só texto fixo: nada digitado pela pessoa entra aqui. */
const AJUDA = {
  comecar1: ['O app precisa saber de onde você está partindo.', [
    ['Conta', 'Escreva o nome do banco ou da conta que você mais usa.'],
    ['Saldo de hoje', 'Abra o app do banco, veja quanto tem e copie o valor. Se não tem nada, digite 0.'],
    ['Quanto recebe', 'É opcional, mas é com isso que o app diz se uma compra cabe. Coloque o valor que cai na conta e o dia.']], 'Dá para mudar tudo depois, em Saldo e em Fixas.'],
  comecar2: ['O cartão diz ao app em qual fatura cada compra vai cair.', [
    ['Dia em que vence', 'É o último dia para pagar a fatura. Aparece no app do cartão.'],
    ['Qual dia você sabe?', 'Escolha o dia em que a fatura fecha ou o melhor dia de compra. Basta um: o app calcula o outro. Não sabe nenhum? Escolha Não sei e o app estima.'],
    ['Confira a frase abaixo', 'Ela mostra em qual fatura entraria uma compra feita hoje. Se não bater com o banco, ajuste o dia.'],
    ['Limite', 'É opcional. Serve para ver quanto ainda está livre.']], 'Tem mais de um cartão? Cadastre um agora e os outros depois, em Cartões. Se não usa, toque em Não uso cartão.'],
  comecar3: ['Lance um gasto real para ver como é rápido.', [
    ['Valor e o que foi', 'Digite quanto gastou e uma palavra para lembrar, como Mercado.'],
    ['Categoria', 'É o tipo do gasto. Serve para ver para onde vai o dinheiro.'],
    ['Como pagou', 'No crédito, entra na fatura. Nas outras formas, sai do saldo.']], 'Se esse gasto já estava descontado no saldo que você digitou, escolha Sim, só anote o gasto. Se não quer lançar agora, toque em Pular.'],
  inicio: ['É o resumo do seu dinheiro: quanto tem, o que vai vencer e quanto deve sobrar.', [
    ['Ver o saldo', 'O número grande é o saldo de hoje. Abaixo dele, quanto deve ter no fim do mês. Se estiver escondido, toque em Ver saldo.'],
    ['Lançar rápido', 'Use os botões Despesa, Receita, Saldo e Cartões.'],
    ['Saber se uma compra cabe', 'Toque em Uma nova compra cabe no meu bolso?'],
    ['Entender o mês', 'Entra, Sai e Sobra são do mês inteiro, com o que já está previsto.'],
    ['Ver o que vence', 'Próximos 15 dias lista as contas e faturas a pagar.'],
    ['Receber lembretes', 'Toque em Me avisar um dia antes e abra o arquivo com o calendário do celular.'],
    ['Esconder os valores', 'Toque no olho, no alto da tela. O cadeado bloqueia o app.'],
    ['Escolher o que aparece', 'No fim da tela, toque em Personalizar o Início.']], 'Se aparecer um aviso de saldo negativo, toque em Ver o calendário para achar o dia do problema.'],
  extrato: ['É a lista de tudo que entrou e saiu, mês a mês.', [
    ['Trocar de mês', 'Use as setas ao lado do nome do mês.'],
    ['Procurar', 'Digite uma palavra, uma pessoa ou um valor. A busca olha todos os meses.'],
    ['Filtrar', 'Escolha o tipo, a categoria e o cartão ou a conta.'],
    ['Corrigir ou apagar', 'Toque no lançamento para abrir.'],
    ['Ver compras inteiras', 'No filtro de tipo, escolha Compras inteiras. Mostra o valor total no dia da compra, e não a parcela.'],
    ['Levar para uma planilha', 'Toque em Exportar para planilha (CSV).']], 'Compra no cartão aparece no mês em que a fatura vence, porque é quando o dinheiro sai.'],
  lancar: ['Anote aqui cada gasto. Leva poucos segundos.', [
    ['1. Digite o valor', 'Dá para somar direto no campo, como 20+15.'],
    ['2. Confira o dia e escreva o que foi', 'O dia já vem com a data de hoje.'],
    ['3. Escolha a categoria', 'É o tipo do gasto. Use Por Fora só quando outra pessoa vai te pagar.'],
    ['4. Escolha como pagou', 'Crédito entra na fatura do cartão. Débito, Pix e Dinheiro saem da conta que você escolher.'],
    ['5. No crédito, veja o cartão e as parcelas', 'O app sugere o cartão com mais prazo e mostra em qual fatura entra cada parcela. Digite o valor total da compra, não o da parcela.'],
    ['6. Toque em Lançar despesa', 'Errou? Toque em Desfazer, na faixa que aparece no alto.'],
    ['Repetir um gasto', 'Toque em um dos recentes no topo: os campos se preenchem sozinhos.'],
    ['Corrigir um antigo', 'Toque nele em Últimos lançamentos.']], 'Antes de uma compra grande, toque em Ver se cabe antes de comprar.'],
  receitas: ['Anote aqui o dinheiro que entra: venda, serviço, presente, reembolso.', [
    ['Lançar', 'Digite o valor, o dia e a conta em que entrou. Depois toque em Lançar receita.'],
    ['Anotar algo que ainda vai entrar', 'Coloque a data futura. O valor já aparece na previsão.'],
    ['Corrigir ou apagar', 'Toque na receita, na lista abaixo.']], 'Salário de todo mês fica melhor em Fixas, porque se repete sozinho. Pagamento de quem te deve vai em Por Fora.'],
  cartoes: ['Seus cartões, com limite, vencimento e faturas.', [
    ['Cadastrar um cartão', 'Toque em + Novo cartão. Informe o vencimento e o dia em que a fatura fecha, ou o melhor dia de compra. O app calcula o resto.'],
    ['Mudar dias, limite ou cashback', 'Toque em Editar no cartão.'],
    ['Ver as compras de uma fatura', 'Toque em Ver itens, ou em Ver faturas de cada mês.'],
    ['Pagar a fatura', 'Toque em Marcar paga. Se o desconto automático estiver ligado no cartão, o app faz isso no vencimento.'],
    ['Lançar estorno', 'Use quando a loja devolver uma compra, inteira ou em parte.'],
    ['Jogar para frente', 'Passa o que está em aberto para a fatura do mês seguinte, só no app. Use para acertar a data de cobrança.'],
    ['Mudar vencimento', 'Vale só para aquela fatura, quando ela vence em outro dia.']], 'O app só anota. O pagamento de verdade você faz no banco.'],
  comparar: ['Mostra qual cartão deixa mais dinheiro com você em uma compra.', [
    ['Comparar', 'Digite o valor, o dia e as parcelas. O resultado aparece embaixo.'],
    ['Escolher a prioridade', 'Maior ganho olha rendimento e cashback. Mais prazo olha quantos dias você tem para pagar.'],
    ['Testar um desconto', 'Digite o desconto à vista em % e veja se vale mais que parcelar.'],
    ['Ver quantos cartões vale a pena usar', 'Digite quanto gasta no cartão por mês.'],
    ['Mudar a conta do rendimento', 'Toque em Mudar para ajustar CDI, quanto rende e imposto.']], 'É uma estimativa. O ganho só existe se o dinheiro da compra ficar rendendo até o vencimento.'],
  mercado: ['Mostra os números da economia que mexem com o seu dinheiro.', [
    ['CDI e Selic', 'São a base do rendimento de contas e investimentos simples.'],
    ['IPCA', 'É a inflação: quanto os preços subiram.'],
    ['Dólar', 'É a cotação de referência do Banco Central.'],
    ['INCC, IGP-M, INPC e TR', 'São os índices que reajustam contratos, como imóvel na planta e financiamento.'],
    ['Atualização', 'É automática, sempre que há internet. No topo aparece o dia e a hora. Sem internet, fica o último valor, com a data.'],
    ['Tesouro Direto', 'Lista os títulos com taxa e preço na data informada. É renovada sozinha nos dias úteis.']], 'São só informações, não recomendação de investimento.'],
  fatura: ['Mostra tudo que está em cada fatura e para onde foi o dinheiro.', [
    ['Escolher o cartão', 'Toque no nome dele, ou em Todos para somar.'],
    ['Trocar de mês', 'Use as setas ou toque em um mês, no fim da tela.'],
    ['Entender a fatura', 'Veja quanto é de cada cartão, de cada categoria, à vista ou parcelado.'],
    ['Pagar, estornar ou mudar a data', 'Escolha um cartão no topo e os botões aparecem.'],
    ['Corrigir uma compra', 'Toque nela na lista.']], 'O mês da fatura é o mês em que ela vence.'],
  parcelas: ['Mostra até quando vão as parcelas do cartão e quanto ainda falta.', [
    ['Ver o futuro', 'Em Até quando vão as parcelas, cada linha é um mês. Ela avisa quando uma compra termina.'],
    ['Ver uma compra', 'Toque em Ver parcelas para saber em qual fatura cai cada uma e quais já foram pagas.'],
    ['Corrigir', 'Toque em Editar.'],
    ['Adiantar parcelas', 'Toque em Ver parcelas: o app mostra a partir de qual desconto vale a pena. Se adiantar no banco, lance o desconto como estorno. As parcelas continuam nos meses em que venceriam.'],
    ['Testar mais uma', 'Toque em Uma nova parcela cabe?'],
    ['Ver as que acabaram', 'Toque em Quitadas.'],
    ['Parecem parcelas', 'Se o app achar valores iguais em meses seguidos, ele pergunta. Assinatura não é parcela: toque em Não é.']], 'Para criar uma, lance uma despesa no crédito com 2 parcelas ou mais. Empréstimo, carnê e crediário ficam em Dívidas.'],
  conferir: ['Descobre se esqueceu de lançar alguma compra no cartão.', [
    ['1. Abra o app do banco', 'Veja quanto do limite está em uso.'],
    ['2. Digite aqui o valor em uso', 'O app compara com o que está lançado.'],
    ['Se faltar', 'Procure a compra esquecida e lance, ou toque em Adicionar esse valor.'],
    ['Se sobrar', 'Veja se há compra repetida ou fatura paga que não foi marcada.']], 'Digite o limite usado, e não o disponível.'],
  saldo: ['Aqui você confere se o app está igual ao banco.', [
    ['Corrigir o saldo', 'Veja o valor no app do banco. Volte aqui, toque em Ver saldo (pede a senha ou a digital), digite o valor de cada conta e toque em Salvar saldo do dia.'],
    ['Corrigir um dia passado', 'Troque a data no topo.'],
    ['Criar ou mudar contas', 'Use + Nova conta e Editar ou remover contas. Dinheiro na carteira também é uma conta.'],
    ['Ver o que vem pela frente', 'Em Projeção, cada linha é uma entrada ou saída prevista e o saldo depois dela.'],
    ['Passar dinheiro de uma conta para outra', 'Toque em Transferir entre contas, no fim da tela. Não conta como gasto.']], 'Conferir uma vez por semana já basta. O saldo que você salva vale mais que a conta do app.'],
  fixas: ['São as contas e entradas que se repetem todo mês. Cadastre uma vez só.', [
    ['Cadastrar o salário', 'Toque em + Salário ou outra entrada.'],
    ['Cadastrar uma conta', 'Toque em + Nova conta fixa. Escolha Desconta da conta, para aluguel e luz, ou Lançar no cartão, para assinaturas.'],
    ['Só ser lembrado', 'Escolha Só lembrete: aparece, mas não mexe no saldo.'],
    ['Mudar o valor', 'Toque em Editar e diga a partir de qual mês vale. Os meses antigos não mudam.'],
    ['Não foi paga ainda', 'Toque em Desfazer para ela voltar a ficar em aberto.']], 'Para conta que varia, como luz, use um valor médio e ajuste quando chegar.'],
  calendario: ['Mostra em que dia o dinheiro entra, sai e quanto sobra.', [
    ['Ler o calendário', 'Verde é dinheiro entrando. Amarelo é conta ou gasto. O número pequeno é o saldo previsto no fim do dia. Aparece ••? Toque em Ver saldo.'],
    ['Ver um dia', 'Toque nele: os detalhes aparecem embaixo.'],
    ['Trocar de mês', 'Use as setas. Dá para olhar meses futuros.'],
    ['Ver em tabela', 'Toque em Ver tabela do mês.'],
    ['Receber lembretes no celular', 'Toque em Levar vencimentos para o calendário do celular e abra o arquivo.']], 'Número em vermelho é dia em que o dinheiro não vai dar. Adie um gasto ou antecipe uma entrada.'],
  planejar: ['Aqui você decide quanto quer gastar e quanto quer guardar.', [
    ['Limite por categoria', 'Toque em Definir limite. A barra fica amarela em 80% e vermelha quando passa.'],
    ['Objetivos', 'Toque em + Novo objetivo. Com uma data, o app diz quanto guardar por mês. Atualize o valor guardado quando juntar mais.'],
    ['Reserva de emergência', 'O app calcula a meta pelo seu gasto típico. Em Ajustar reserva, escolha quantos meses quer cobrir.'],
    ['Orçamento planejado', 'Liste quanto pretende gastar com cada coisa e veja o total.'],
    ['Meta de sobra', 'Diga quanto quer que sobre no mês. O Resumo mostra se está conseguindo.'],
    ['Dólar e anotações', 'Se tiver dólares, veja quanto valem. Use as anotações para lembretes seus.']], 'Comece por uma categoria só, a que mais pesa.'],
  painel: ['Mostra só o que é seu, sem misturar com o dinheiro de outras pessoas.', [
    ['Sobrou para você', 'É o que restou no mês. Poupança é a parte do que entrou que você não gastou.'],
    ['Seu gasto e sua entrada', 'As compras que outra pessoa paga saem dos dois lados.'],
    ['Dinheiro dos outros', 'É o que alguém te adiantou ou ainda precisa te pagar.'],
    ['Ajuste', 'É a diferença entre o saldo e os lançamentos. Costuma ser gasto não anotado.'],
    ['Comparar meses', 'Na tabela do fim, toque em um mês para abrir.']], 'As faturas contam no mês em que vencem.'],
  resumo: ['Explica, passo a passo, por que sobrou ou faltou dinheiro no mês.', [
    ['Ler a conta', 'Começa no saldo antes do mês, soma o que entra, tira o que sai e chega ao saldo final.'],
    ['Ver com os gastos do dia a dia', 'Mostra como o mês pode acabar se você gastar como nos últimos meses.'],
    ['Comparar categorias', 'Seta para cima quer dizer que gastou mais que no mês anterior.'],
    ['Cuidar das faturas', 'Embaixo ficam as faturas do mês, com os botões para ver, pagar ou estornar.'],
    ['Ver quem te deve', 'Toque em Quem me deve.']], 'Use as setas do topo para ver outros meses.'],
  dividas: ['Junte aqui empréstimos, financiamentos e acordos, para saber quanto paga de juros e quando fica livre.', [
    ['Cadastrar', 'Toque em + Nova dívida. Informe quanto falta quitar e o que souber. O app descobre os juros, a parcela ou quantas faltam.'],
    ['Colocar o reajuste', 'Se o contrato tem INCC, IPCA, IGP-M, TR ou uma porcentagem por ano, escolha em Tem reajuste além dos juros? O app mostra quanto a parcela deve subir.'],
    ['Imóvel na planta', 'Cadastre as parcelas da obra com o INCC. O valor das chaves vai em outra dívida, com 1 parcela na data da entrega. Se for financiar no banco, não cadastre esse valor. Depois das chaves, veja no contrato qual índice passa a valer e troque em Editar dívida.'],
    ['Ver detalhes', 'Mostra os juros e o reajuste de cada mês e quando termina.'],
    ['Testar um pagamento extra', 'Em Ver detalhes, digite um valor. O app mostra quanto economiza e quantos meses adianta.'],
    ['Registrar o pagamento extra', 'Pague primeiro com o credor e depois toque em Registrar pagamento extra.'],
    ['Comparar com a renda', 'A barra mostra quanto do que você recebe vai para dívidas.']], 'As parcelas já entram no saldo previsto: não lance de novo. O contrato pode ter seguro ou tarifa, então confirme com o credor o valor para quitar.'],
  simular: ['Descubra antes de comprar se a parcela cabe na sua vida.', [
    ['1. Digite o valor', 'Coloque o preço da compra ou quanto quer pegar emprestado.'],
    ['2. Diga em quantas parcelas', 'Se tiver juros, digite quanto é por mês. Sem juros, deixe em branco.'],
    ['3. Escolha como vai pagar', 'Um cartão, ou Boleto ou empréstimo.'],
    ['4. Toque em Ver o impacto', 'O app responde se cabe, se aperta ou se não cabe, e mostra cada mês com a compra.'],
    ['Decidiu comprar?', 'Toque no botão do fim para lançar sem digitar de novo.']], 'Simular não lança nada. Para uma resposta certa, sua renda precisa estar em Fixas.'],
  fora: ['Controle o que outras pessoas devem a você: uma compra no seu cartão ou dinheiro emprestado. A categoria se chama Por Fora.', [
    ['Emprestou faz tempo?', 'Ao lançar, coloque o dia em que emprestou, ou marque Sim, só anote. O saldo não muda.'],
    ['1. Cadastre a pessoa', 'Toque em + Nova pessoa.'],
    ['2. Lance a compra dela', 'Toque em + Lançar na pessoa. Se for parcelada, o app separa mês a mês.'],
    ['3. Quando ela pagar', 'Toque em Recebi um pagamento e digite quanto foi. Pode ser só uma parte.'],
    ['Cobrar', 'Toque em Enviar cobrança. O texto vem pronto e você escolhe para quem mandar.'],
    ['Marcar uma parcela', 'Toque em Recebi ao lado dela. Foi engano? Toque em Recebido para voltar.'],
    ['Ignorar coisas antigas', 'Toque em Mudar a data inicial.']], 'Não lance o pagamento também como Receita, para não contar duas vezes.'],
  fluxo: ['É o mês em tabela, dia por dia.', [
    ['Ler a tabela', 'Cada linha é um dia com movimento: o que entrou, as contas e faturas, os gastos do dia a dia e o saldo no fim.'],
    ['Entender o ✓', 'Marca o dia em que você salvou o saldo. O número ao lado é a diferença para os lançamentos.'],
    ['Trocar de mês', 'Use as setas do topo.']], 'Diferença grande no ✓ costuma ser gasto que não foi lançado.'],
  ano: ['O ano inteiro em uma tela.', [
    ['Faturas por cartão', 'Mostra quanto cada cartão cobra em cada mês.'],
    ['Entrou, saiu e sobra', 'Mostra em quais meses sobrou e em quais faltou.'],
    ['Trocar de ano', 'Use as setas do topo.']], 'No celular, arraste a tabela para o lado se ela não couber.'],
  aprender: ['Respostas curtas para as dúvidas mais comuns.', [
    ['Ler', 'Toque em um assunto para abrir. Toque de novo para fechar.'],
    ['Por onde começar', 'Leia Meu primeiro dia e depois Rotina de 1 minuto.']], 'Cada tela também tem o seu Como usar, no topo.'],
  ajustes: ['Deixe o app do seu jeito e proteja os seus dados.', [
    ['Backup', 'Exporte com senha e guarde o arquivo fora do celular. Se perder o aparelho, é ele que traz tudo de volta.'],
    ['Segurança', 'Troque a senha, ative a digital e crie o código de recuperação, que serve se esquecer a senha.'],
    ['Aparência', 'Escolha tema claro ou escuro, a cor e letra grande.'],
    ['Cores dos botões', 'Claro e escuro só separam um botão do outro. A cor de destaque é a ação principal ou a opção escolhida (com ✓). Vermelho remove.'],
    ['Categorias', 'Toque em uma para mudar o nome ou remover. Use + Categoria para criar.'],
    ['Início', 'Escolha quais blocos aparecem.'],
    ['Apagar tudo', 'Remove os dados deste aparelho. Exporte um backup antes.']], 'No exemplo, backup e segurança não aparecem: eles ficam só nos seus dados.'],
  investir: ['Mostra quanto o seu dinheiro pode virar se você guardar todo mês.', [
    ['Quanto guardar', 'Digite um valor ou toque em uma sugestão. Comece com o que não faz falta.'],
    ['Quanto vou ter', 'Escolha de 1 a 20 anos e veja o total, já sem o imposto.'],
    ['Quando chego a um valor', 'Digite a meta, ou toque em um objetivo seu, e o app diz o mês.'],
    ['Onde simular', 'Escolha um título do Tesouro, um CDB, a poupança ou outra taxa. As taxas são as de hoje.'],
    ['Aumentar todo ano', 'O valor mensal pode subir uma porcentagem, como o IPCA, ou um valor fixo em reais.'],
    ['Atalhos', 'Toque para somar o 13º, as parcelas que vão acabar ou parte de um aumento. O primeiro da lista é o que mais ajuda.'],
    ['Em dinheiro de hoje', 'É quanto o total compraria agora, porque os preços sobem até lá.']], 'É só uma conta: o app não aplica o dinheiro nem recomenda investimento.'],
  menu: ['Daqui você chega a todas as telas.', [
    ['Ver com números de exemplo', 'Abre o app já preenchido, para você entender como funciona. Seus dados não mudam.'],
    ['Dia a dia', 'Despesa e Receita anotam. Saldo confere com o banco. Extrato lista tudo. Fixas guarda o que se repete todo mês.'],
    ['Compromissos', 'Cartões, Faturas, Parceladas, Dívidas e Por Fora, que é o que os outros te devem.'],
    ['Futuro', 'Cabe no bolso? testa uma compra. Investir mostra quanto o dinheiro guardado pode virar. Planejar define limites e objetivos.'],
    ['Análises', 'Resumo, Painel, Ano e Fluxo diário mostram para onde vai o dinheiro. Deixe para quando já estiver acostumado.'],
    ['Bloquear', 'O botão do fim fecha o app com a sua senha.']], 'Nas primeiras semanas, bastam Lançar, Cartões, Fixas e Cabe no bolso?']
};
/* formulários: começo do título → ajuda */
const AJUDA_FORM = [
  [/^(Novo|Editar) cartão/, ['Só nome, vencimento e o fechamento (ou melhor dia) são necessários. O resto é opcional.', [
    ['Dia do vencimento', 'É o último dia para pagar a fatura.'],
    ['Qual dia você sabe?', 'Fechamento é o último dia que entra na fatura. Melhor dia é o seguinte. Se o seu cartão conta em dias antes do vencimento, escolha essa opção.'],
    ['Descontar a fatura sozinho', 'No vencimento, o app marca como paga e tira da conta escolhida.'],
    ['Cashback', 'É a parte que volta para você. Digite a porcentagem que o cartão informa.'],
    ['Mensalidade', 'Digite se o cartão cobra. Se fica grátis a partir de um gasto, informe o valor.'],
    ['Cartão novo ou vencimento trocado', 'Só preencha se o banco mudou o dia: diga quando vence a fatura aberta e o melhor dia depois dela.']]]],
  [/^(Nova|Editar) (conta|entrada) fixa/, ['Cadastre uma vez e o app repete todo mês.', [
    ['O que o app faz?', 'Desconta da conta: aluguel, luz. Entra na conta: salário. Lançar no cartão: assinaturas. Só lembrete: não mexe no saldo.'],
    ['Começa no mês', 'Ao mudar o valor, escolha a partir de qual mês. Os anteriores não mudam.'],
    ['Lançar automaticamente', 'Ligado, o app marca como pago no dia. Desligado, você marca.']]]],
  [/^(Nova|Editar) dívida/, ['Você não precisa saber tudo: o app calcula o que faltar.', [
    ['Quanto falta para quitar', 'É o valor para pagar tudo hoje. Peça ao credor ou veja no app do banco. Não sabe? Deixe vazio: o app usa a parcela vezes quantas faltam.'],
    ['Consignado', 'Se a parcela já sai antes de o salário cair, marque Já vem descontada do salário.'],
    ['Cheque especial', 'Se a sua conta já aparece negativa, não cadastre: o valor já está no saldo.'],
    ['O que você não sabe?', 'Escolha juros, parcela ou quantas faltam, e preencha os outros dois.'],
    ['Juros', 'Veja no contrato se é ao mês ou ao ano e escolha a opção certa.'],
    ['Reajuste', 'É um aumento além dos juros. Procure no contrato as palavras correção monetária, reajuste ou o nome do índice.'],
    ['Todo mês ou uma vez por ano?', 'O contrato diz. Reajuste mensal só é permitido em contrato de imóvel de 36 meses ou mais.'],
    ['Quanto deve subir', 'Pode deixar vazio: o app usa o que o índice somou nos últimos 12 meses.']]]],
  [/^Lançar estorno/, ['Use quando a loja devolver o dinheiro no cartão.', [
    ['Valor inteiro', 'Escolha a compra e deixe o valor vazio. Em compra parcelada, vale para aquela parcela.'],
    ['Só uma parte', 'Escolha a compra e digite o valor devolvido.']]]],
  [/^Jogar para/, ['Passa o que está em aberto para a fatura do mês seguinte, só aqui no app.', [
    ['Cartão que ainda não começou a cobrar', 'Marque a opção: as compras novas também vão para o mês seguinte.'],
    ['Voltar atrás', 'Na fatura nova, toque em Desfazer: voltar um mês.']]]],
  [/^Vencimento da fatura/, ['Muda só esta fatura. As outras continuam no dia normal.', [
    ['Esta fatura vence em', 'Escolha a data que está no banco.'],
    ['Se ela já fechou', 'Informe o último dia de compra que entrou. Compras depois dele vão para a próxima.']]]],
  [/^Transferência entre contas/, ['Passa dinheiro de uma conta sua para outra. Não é gasto nem receita.', [
    ['Preencher', 'Digite o valor, o dia, de onde sai e onde entra.']]]],
  [/^Reserva de emergência/, ['É o dinheiro guardado para imprevistos.', [
    ['Quantos meses', 'Diga por quantos meses quer conseguir se manter sem renda. Muita gente começa com 3 e vai até 6.'],
    ['Quanto já tem', 'Digite o que está separado para isso, ou marque para contar o seu saldo total.']]]]
];
let ajudaAberta = '', ajudaTela = '';
const blocoAjuda = ([para, itens, dica], tela, aberta) => `<details class="ajuda" ${tela ? `data-ajuda="${tela}"` : ''} ${aberta ? 'open' : ''}><summary><i aria-hidden="true">?</i><span>Como usar</span></summary><p>${para}</p><dl>${itens.map(([t, x]) => `<dt>${t}</dt><dd>${x}</dd>`).join('')}</dl>${dica ? `<p class="dica"><b>Dica:</b> ${dica}</p>` : ''}</details>`;
/* logo abaixo do título; entra fechada e fica como a pessoa deixou enquanto ela está na tela */
function porAjuda(tela) {
  const app = $('#app'), h = app.querySelector('h1'); if (!h) return;
  if (tela === 'inicio' && db.prefs.passo) tela = 'comecar' + db.prefs.passo;
  if (tela !== ajudaTela) { ajudaTela = tela; ajudaAberta = ''; }
  if (!AJUDA[tela]) return;
  let e = h; while (e.parentElement !== app) e = e.parentElement;
  if (e.querySelector('.hero, .box')) e = h.closest('.top') || h; // o título pode estar dentro da grade
  const passo = !!db.prefs.passo;
  e.insertAdjacentHTML('afterend', `<div class="guia">${blocoAjuda(AJUDA[tela], tela, ajudaAberta === tela)}${demo || tab === 'menu' ? '' : btn(svg('olho') + '<span>Ver exemplo</span>', () => abrirExemplo(passo || !EXEMPLO[tab] ? 'inicio' : tab), 'verexemplo')}</div>${avisoExemplo()}`);
}
const ajudaForm = titulo => { const a = AJUDA_FORM.find(([r]) => r.test(titulo)); return a ? blocoAjuda(a[1]) : ''; };
document.addEventListener('toggle', e => { const t = e.target.dataset?.ajuda; if (t && t === ajudaTela) ajudaAberta = e.target.open ? t : ''; }, true);
