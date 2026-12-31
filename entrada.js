/* Versão de teste: demonstração com treino, boas-vindas e código de recuperação.
   Carrega antes do app.js; as funções só usam as utilidades dele quando são chamadas. */

/* ---------- entrada ---------- */
let demo = false, criando = false, treino = {};
function telaBoasVindas(el) {
  el.innerHTML = `<form><div class="logo">${svg('saldo')}</div><h1>Saldo</h1>
    <p>Saiba quanto vai sobrar no mês e se uma nova parcela cabe no seu bolso.</p>
    <ul class="pontos"><li>Sem senha do banco</li><li>Dados criptografados neste aparelho</li><li>Dívidas e parcelas até o último mês</li></ul>
    <button type="button" class="pri" id="demo">Ver com números de exemplo</button>
    <button type="button" class="sec" id="novo">Começar com meus dados</button>
    <button type="button" class="link" id="priv">Privacidade</button>
    <p class="note">Versão de teste. Pode ter falhas: não use como seu único controle.</p></form>`;
  el.querySelector('#demo').onclick = iniciarDemo;
  el.querySelector('#novo').onclick = () => { criando = true; lockScreen(); };
  el.querySelector('#priv').onclick = privacidade;
}
function privacidade() {
  const d = $('#dlg');
  d.innerHTML = `<h2 style="margin-top:0">Privacidade</h2>
    <p>O que você lança fica <b>só neste aparelho</b>, criptografado com a sua senha. Nesta versão de teste não há conta online nem envio dos seus lançamentos.</p>
    <p>Com internet, o app busca CDI, Selic, IPCA, dólar e os índices de reajuste no Banco Central. Essa busca não leva os seus lançamentos.</p>
    <p>Nunca digite senha de banco, número de cartão ou CPF. O app não precisa deles.</p>
    <p>Limpar os dados do navegador apaga os lançamentos. Faça backup em Ajustes. Lá também dá para apagar tudo.</p>
    <button type="button" class="pri" id="ok">Entendi</button>`;
  d.querySelector('#ok').onclick = () => d.close();
  d.showModal();
}

/* ---------- exemplo: vive só na memória, nunca é gravado ----------
   Com conta aberta, os dados reais e a chave saem de cena e ficam em "real". Sem a chave não há como gravar o exemplo por cima. */
let real = null;
function telaLimpa() {
  month = today().slice(0, 7); snapDate = today(); q = ftype = fcat = fonde = calDay = ''; unmarked = {}; ini = {}; sim = simVazio(); inv = invVazio(); exp = newExp(); inc = newInc(); shown = [];
  $('#toast')?.remove(); anterior = '';
}
function abrirExemplo(tela = 'inicio') {
  if (!demo && key) real = { db, key, salt, iter, rec, secret, aberto, tab, month, ini, exp, inc, sim, inv };
  const p = real ? real.db.prefs : {}; key = secret = rec = null;
  demo = true; treino = {}; telaLimpa(); db = dadosDemo(); applyDue(db);
  inv = { ...invVazio(), mensal: '300,00', modo: 'meta', meta: '20.000,00', ver: true };
  ['tema', 'dark', 'cor', 'grande', 'lock'].forEach(k => { if (k in p) db.prefs[k] = p[k]; });
  locked = false; aberto = true; seen = Date.now(); tab = tela;
  const el = $('#lock'); el.hidden = true; el.innerHTML = '';
  render(); scrollTo(0, 0); buscarMercado();
}
const iniciarDemo = () => abrirExemplo();
/* volta para a mesma tela, com tudo como estava */
function voltarReal() {
  const r = real, d = $('#dlg'); if (!r) return;
  if (d.open) d.close();
  telaLimpa(); demo = false; real = null; ({ db, key, salt, iter, rec, secret, aberto, tab, month, ini, exp, inc, sim, inv } = r);
  boot(); scrollTo(0, 0); toast('Você voltou aos seus dados');
}
const usarMeu = () => { if (real) return voltarReal(); criando = true; lockScreen(); };
const textoMeu = () => real ? 'Voltar aos meus dados' : 'Começar com meus dados';
/* o que olhar em cada tela do exemplo */
const EXEMPLO = {
  inicio: 'Esta pessoa recebe R$ 4.800 por mês. Veja quanto ela tem hoje, quanto deve sobrar e o que vence nos próximos dias.',
  extrato: 'Tudo o que entrou e saiu da conta e do cartão. Toque em um lançamento para ver como se corrige.',
  lancar: 'Digite 32, escolha Pix e lance. Depois volte ao Início: o saldo diminui na hora.',
  receitas: 'O salário entra sozinho todo mês. Aqui se anota o que vem a mais, como uma venda.',
  cartoes: 'Dois cartões com dias diferentes. O app diz qual usar hoje para pagar mais tarde.',
  comparar: 'Digite o valor de uma compra e veja em qual cartão ela sai melhor.',
  mercado: 'Estes números são de verdade: vêm do Banco Central e se atualizam sozinhos.',
  fatura: 'Veja quanto da fatura é parcela antiga e quanto é compra nova.',
  parcelas: 'A geladeira, o celular e o tênis terminam em meses diferentes. Veja em qual mês o orçamento alivia.',
  conferir: 'Digite 3.000 no Cartão Exemplo. O app mostra quanto falta lançar para bater com o banco.',
  saldo: 'O saldo de cada conta. Na vida real, basta conferir com o banco uma vez por semana.',
  fixas: 'Aluguel, internet e energia foram cadastrados uma vez e se repetem todo mês. As parcelas das dívidas também entram aqui.',
  calendario: 'Cada dia mostra o que entra e o que vence. Toque em um dia marcado.',
  planejar: 'Um limite para Alimentação, outro para Lazer e uma viagem como objetivo.',
  painel: 'O resultado do mês: quanto entrou, quanto foi gasto e quanto sobrou.',
  resumo: 'A conta completa da sobra do mês, linha por linha.',
  dividas: 'Um empréstimo com juros e a entrada de um apartamento na planta com INCC, que sobe todo mês. Toque em Ver detalhes e teste um pagamento extra.',
  simular: 'Digite R$ 3.000 em 10 vezes e toque em Ver o impacto. O app diz se cabe e o que muda em cada mês.',
  investir: 'Esta pessoa quer juntar R$ 20.000 guardando R$ 300 por mês. Toque nos atalhos e veja quanto tempo ela ganha.',
  fora: 'Ana comprou no cartão desta pessoa e paga por mês. Aqui se vê quanto ela ainda deve.',
  fluxo: 'O saldo dia a dia. Dá para ver em que dia do mês o dinheiro fica mais curto.',
  ano: 'O ano inteiro em uma tabela, mês a mês.'
};
const avisoExemplo = () => demo && EXEMPLO[tab] ? `<div class="exemplo"><b>Neste exemplo</b><p>${EXEMPLO[tab]}</p></div>` : '';
const TREINO = [
  ['gasto', 'Lance um gasto de R$ 32', 'Toque em Lançar, digite 32, escolha Pix e confirme. O saldo do Início diminui.', () => go('lancar')],
  ['parcelas', 'Veja até quando vão as parcelas', 'A geladeira, o celular e o tênis terminam em meses diferentes.', () => go('parcelas')],
  ['simular', 'Teste uma compra de R$ 3.000 em 10x', 'O app diz se cabe e mostra o efeito em cada mês.', () => abrirSimulador('3.000,00', 10, 'azul')],
  ['divida', 'Pague R$ 500 a mais no empréstimo', 'Abra os detalhes da dívida e veja quanto deixa de pagar de juros.', () => go('dividas')]];
function conferirTreino() {
  if (db.expenses.some(e => !e.id.startsWith('demo') && !(e.desc || '').startsWith('Extra: '))) treino.gasto = 1;
  if (db.expenses.some(e => (e.desc || '').startsWith('Extra: '))) treino.divida = 1;
  if (tab === 'parcelas') treino.parcelas = 1;
  if (tab === 'simular' && sim.ver) treino.simular = 1;
  return TREINO.filter(t => treino[t[0]]).length;
}
function faixaDemo() {
  if (!demo) return '';
  const n = conferirTreino();
  return `<div class="faixa" role="note"><span><b>É um exemplo</b><br>${real ? 'Seus dados não mudam' : 'Nada é gravado'}</span><span>${real ? '' : tab === 'inicio' ? btn('Reiniciar', iniciarDemo) : btn(`Treino ${n}/${TREINO.length}`, () => go('inicio'))}${btn(real ? 'Sair do exemplo' : 'Usar o meu', usarMeu, 'forte')}</span></div>`;
}
function boxTreino() {
  if (!demo) return '';
  const n = conferirTreino(), prox = TREINO.find(t => !treino[t[0]]);
  if (!prox) return `<div class="box wide"><h2>Treino completo</h2><p>Você já sabe o principal. Agora use com os seus números${real ? '' : ': são três passos'}.</p>${btn(textoMeu(), usarMeu, 'pri')}</div>`;
  return `<div class="box wide">${head('Aprenda fazendo')}${bar(n, TREINO.length, `${n} de ${TREINO.length} feitos`, true)}${TREINO.map(t => treino[t[0]] ? `<div class="step ok">✓ ${t[1]}</div>` : t === prox ? `<div class="agora"><b>${t[1]}</b><p>${t[2]}</p>${btn('Fazer agora', t[3], 'pri')}</div>` : `<div class="step depois">${t[1]}</div>`).join('')}</div>`;
}
function dadosDemo() {
  const cur = today().slice(0, 7), m = n => addM(cur, n), em = (n, d) => dayIn(m(n), d), o = blank(); let k = 0;
  const gasto = (date, value, desc, cat, method, n = 1, extra = {}) => {
    if (date > today()) return;
    o.expenses.push({ id: 'demo' + (++k), ts: Date.parse(date) + k, value, date, desc, cat, method, cardId: method === 'Crédito' ? 'azul' : '', accountId: method === 'Crédito' ? '' : 'conta', n, personId: '', ...extra });
  };
  o.accounts = [{ id: 'conta', name: 'Conta principal' }, { id: 'din', name: 'Dinheiro' }];
  const cartao = { accountId: 'conta', auto: true, openClose: '', openDue: '', cb: 0, fee: 0, feeFree: 0 };
  o.cards = [{ id: 'azul', name: 'Cartão Exemplo', ic: 'EX', color: 'Verde', due: 12, best: 5, limit: 600000, ...cartao }, { id: 'extra', name: 'Cartão Reserva', ic: 'RE', color: 'Amarelo', due: 25, best: 18, limit: 250000, ...cartao }];
  const fixa = (id, name, d, v, mode = 'conta') => ({ id, name, day: d, mode, accountId: 'conta', cardId: '', auto: true, start: m(-4), values: [{ from: m(-4), v }] });
  o.fixed = [fixa('sal', 'Salário', 5, 480000, 'receita'), fixa('alu', 'Aluguel', 10, 125000), fixa('net', 'Internet', 15, 9990), fixa('luz', 'Energia', 18, 16500)];
  for (let i = -4; i <= 0; i++) {
    gasto(em(i, 3), 41200 + i * 900, 'Mercado', 'Alimentação', 'Crédito');
    gasto(em(i, 9), 18000, 'Combustível', 'Transporte', 'Crédito');
    gasto(em(i, 14), 27800 - i * 700, 'Mercado', 'Alimentação', 'Pix');
    gasto(em(i, 20), 9500, 'Cinema e lanche', 'Lazer', 'Crédito');
    gasto(em(i, 22), 7800, 'Farmácia', 'Saúde', 'Débito');
  }
  gasto(em(-4, 11), 264000, 'Geladeira', 'Moradia', 'Crédito', 12);
  gasto(em(-2, 16), 150000, 'Celular', 'Geral', 'Crédito', 10, { cardId: 'extra' });
  o.people = [{ id: 'ana', name: 'Ana (irmã)' }];
  gasto(em(-1, 6), 60000, 'Passagem da Ana', 'Por Fora', 'Crédito', 6, { personId: 'ana' });
  if (em(-1, 17) <= today()) o.incomes.push({ id: 'demoinc', ts: Date.parse(em(-1, 17)), value: 35000, date: em(-1, 17), desc: 'Venda da bicicleta', accountId: 'conta' });
  o.transfers.push({ id: 'demotr', ts: Date.parse(em(-1, 7)), value: 10000, date: em(-1, 7), from: 'conta', to: 'din' });
  o.reserva = { meses: 6, guardado: 420000, saldo: false }; o.meta = 40000; o.dollar = { usd: 20000, rate: 5.6, invested: 108000 };
  gasto(em(-1, 8), 48000, 'Tênis', 'Roupas e cuidados', 'Crédito', 4);
  const d = { id: 'emprestimo', name: 'Empréstimo pessoal', tipo: 'Empréstimo', calc: 'parcela', orig: 600000, saldo: 600000, taxa: 2.9, n: 18, start: m(-3), day: 20, accountId: 'conta' };
  d.parcela = parcelaPrice(d.saldo, d.taxa, d.n);
  const ap = { id: 'planta', name: 'Entrada do apartamento', tipo: 'Imóvel na planta', calc: 'n', orig: 1080000, saldo: 1080000, taxa: 0, parcela: 30000, n: 36, start: m(-3), base: m(-4), day: 15, accountId: 'conta', idx: 'incc', freq: 'mes', reajMes: '', reaj: 6, reajAuto: false, ind: {} };
  o.debts = [d, ap]; o.debts.forEach(x => gravarDivida(o, x));
  o.goals = [{ id: 'viagem', name: 'Viagem', target: 300000, saved: 90000, date: em(10, 1) }];
  o.limits = { Alimentação: 80000, Lazer: 25000 };
  // um só saldo salvo, lá atrás: o de hoje resulta dos lançamentos e fica coerente em qualquer dia
  o.snaps = { [em(-4, 1)]: { values: { conta: 90000, din: 5000 }, ts: 1 } };
  o.prefs = { tour: true };
  return o;
}

/* ---------- boas-vindas em três passos ---------- */
let ini = {};
['input', 'change'].forEach(t => document.addEventListener(t, e => { const k = e.target.dataset.ini; if (k) { ini[k] = e.target.value; previaIni(); } }));
const valIni = (k, padrao = '') => String(ini[k] ?? padrao).trim();
const campoIni = (k, label, attrs = '', padrao = '') => `<label for="ini_${k}">${label}</label><input id="ini_${k}" data-ini="${k}" value="${esc(ini[k] ?? padrao)}" ${attrs}>`;
const selIni = (k, label, l, atual) => `<label for="ini_${k}">${label}</label><select id="ini_${k}" data-ini="${k}">${l.map(([v, n]) => `<option value="${esc(v)}" ${v === atual ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
/* fechamento ou melhor dia: a pessoa informa o que sabe e vê na hora o que o app entendeu */
const TIPOS_DIA = [['fecha', 'Dia em que a fatura fecha'], ['melhor', 'Melhor dia de compra'], ['naosei', 'Não sei: o app estima']];
const fechaEstimado = due => due > 7 ? due - 7 : due + 23; // a maioria dos bancos fecha perto de 7 dias antes
function resumoDia(tipo, dia, due, card) {
  if (tipo === 'naosei') return day(due) ? `Estimei que a fatura fecha no dia <b>${fechaEstimado(due)}</b>, 7 dias antes. Veja na fatura ou no app do banco e corrija em Cartões. ` + resumoDia('fecha', fechaEstimado(due), due, card) : 'Informe o dia em que a fatura vence.';
  if (!day(dia) || !day(due) || (tipo === 'fecha' && dia === due) || (tipo === 'antes' && dia > 25)) return 'Informe os dois dias e o app calcula o resto.';
  const c = { ...card, due, ...diaCartao(tipo, dia) };
  const outro = tipo === 'fecha' ? `Melhor dia de compra: <b>${c.best}</b>.` : tipo === 'melhor' ? `A fatura fecha na véspera do dia <b>${dia}</b>.` : `Próximo melhor dia: <b>${br(bestDate(c))}</b>.`;
  return `${outro} Compra feita hoje entra na fatura que vence em <b>${br(invoiceDue(c, today()))}</b>.`;
}
const resumoIni = () => resumoDia(valIni('tipodia', 'fecha'), Number(valIni('fecha')), Number(valIni('vence')));
function previaIni() { const e = $('#ini_previa'), j = $('#ini_jabox'); if (e) e.innerHTML = resumoIni(); if (j) j.hidden = ['Crédito', 'Dinheiro', ''].includes($('#ini_forma').value); const f = $('#ini_fecha'); if (f) f.hidden = $('label[for=ini_fecha]').hidden = $('#ini_tipodia').value === 'naosei'; }
function previaCartao(c) {
  const d = $('#dlg'), v = k => d.querySelector('#f_' + k), e = document.createElement('div');
  e.className = 'small'; e.id = 'previa'; e.setAttribute('aria-live', 'polite'); e.style.marginTop = '8px'; v('dia').after(e);
  const f = () => { e.innerHTML = resumoDia(v('tipodia').value, Number(v('dia').value), Number(v('due').value), c); };
  ['due', 'tipodia', 'dia'].forEach(k => { v(k).oninput = f; v(k).onchange = f; }); f();
}
function passoIni(n) { if (n > 3) delete db.prefs.passo; else db.prefs.passo = n; save(); render(); scrollTo(0, 0); }
function vComecar() {
  const p = db.prefs.passo, dinheiro = 'inputmode="decimal" placeholder="0,00" autocomplete="off"', dia = 'inputmode="numeric" maxlength="2"';
  let h = `<h1>${['', 'Quanto você tem hoje?', 'Você usa cartão de crédito?', 'Quer lançar um gasto de hoje?'][p]}</h1><div class="etapas" role="img" aria-label="Passo ${p} de 3">${[1, 2, 3].map(i => `<i class="${i <= p ? 'on' : ''}"></i>`).join('')}</div><div class="small">Passo ${p} de 3</div>`;
  if (p === 1) {
    h += box(campoIni('conta', 'Conta que você mais usa', 'placeholder="Ex.: Conta do banco"') + campoIni('saldo', 'Saldo dela hoje (R$)', dinheiro)
      + campoIni('salario', 'Quanto você recebe por mês (R$, opcional)', dinheiro) + campoIni('dia', 'Em que dia recebe', dia, '5')
      + '<div class="small" style="margin-top:12px">Com a renda, o app diz quanto vai sobrar e se uma parcela cabe. Recebe por dia ou por serviço? Deixe em branco e lance cada pagamento em Receita, ou ponha uma média.</div>');
    h += btn('Continuar', () => {
      const v = cents(valIni('saldo')), s = cents(valIni('salario')), d = Number(valIni('dia', '5'));
      if (!need(valIni('saldo') !== '', 'Digite o saldo. Se não tem nada na conta, digite 0.') || !needValor(valIni('saldo')) || !needValor(valIni('salario')) || !need(!s || day(d), 'O dia vai de 1 a 31.')) return;
      if (!by(db.accounts, 'principal')) db.accounts.unshift({ id: 'principal', name: '' });
      by(db.accounts, 'principal').name = valIni('conta') || 'Conta principal';
      // quem já chamou a conta de Dinheiro ou Carteira não precisa de outra igual
      db.accounts = db.accounts.filter(a => a.id !== 'din'); if (!/dinheiro|carteira/i.test(valIni('conta'))) db.accounts.push({ id: 'din', name: 'Dinheiro' });
      db.snaps[today()] = { values: { principal: v }, ts: Date.now() };
      db.fixed = db.fixed.filter(f => f.id !== 'salario');
      if (s > 0) {
        // o saldo de hoje já inclui o que caiu até hoje: a renda conta a partir do próximo dia de pagamento
        const cur = today().slice(0, 7), start = dayIn(cur, d) <= today() ? addM(cur, 1) : cur;
        db.fixed.push({ id: 'salario', name: 'Salário', day: d, mode: 'receita', accountId: 'principal', cardId: '', auto: true, start, values: [{ from: start, v: s }] });
      }
      passoIni(2);
    }, 'pri');
    h += '<details class="box" style="margin-top:16px"><summary><b>Já tenho um backup</b></summary><label for="imp">Escolha o arquivo do backup</label><input type="file" id="imp"></details>';
  } else if (p === 2) {
    h += box(campoIni('cartao', 'Nome do cartão', 'placeholder="Ex.: Cartão azul"') + campoIni('vence', 'Dia em que a fatura vence', dia + ' placeholder="Ex.: 10"')
      + selIni('tipodia', 'Qual dia você sabe?', TIPOS_DIA, valIni('tipodia', 'fecha')) + campoIni('fecha', 'Digite esse dia', dia + ' placeholder="Ex.: 3"')
      + `<div class="small" id="ini_previa" aria-live="polite" style="margin-top:8px">${resumoIni()}</div>` + campoIni('limite', 'Limite (R$, opcional)', dinheiro));
    h += btn('Continuar', () => {
      const due = Number(valIni('vence')), naosei = valIni('tipodia') === 'naosei', f = naosei ? fechaEstimado(due) : Number(valIni('fecha')), tipo = naosei ? 'fecha' : valIni('tipodia', 'fecha');
      if (!need(valIni('cartao'), 'Dê um nome ao cartão.') || !needValor(valIni('limite')) || !need(valIni('vence') !== '', 'Falta o dia em que a fatura vence.') || !need(naosei || valIni('fecha') !== '', 'Falta o dia em que a fatura fecha. Não sabe? Em "Qual dia você sabe?", escolha Não sei.') || !need(day(due) && day(f), 'Confira os dias: de 1 a 31.') || !need(tipo !== 'fecha' || f !== due, 'O fechamento e o vencimento não podem ser no mesmo dia.')) return;
      const c = { id: 'cartao1', name: valIni('cartao'), ic: '', color: 'Verde', due, ...diaCartao(tipo, f), limit: Math.max(0, cents(valIni('limite'))), accountId: 'principal', auto: true, openClose: '', openDue: '', cb: 0, fee: 0, feeFree: 0 };
      db.cards = [...db.cards.filter(x => x.id !== c.id), c];
      passoIni(3);
    }, 'pri');
    h += btn('Não uso cartão', () => { db.cards = db.cards.filter(x => x.id !== 'cartao1'); passoIni(3); }, 'add') + btn('Voltar', () => passoIni(1), 'link');
  } else {
    const formas = [['', 'Escolha'], ...(db.cards.length ? [['Crédito', 'Cartão de crédito']] : []), ['Pix', 'Pix'], ['Débito', 'Débito'], ['Dinheiro', 'Dinheiro']];
    const cats = db.cats.filter(c => c !== 'Por Fora'), cat0 = cats[0];
    const forma = () => formas.some(f => f[0] === ini.forma) ? ini.forma : formas[0][0];
    h += box(campoIni('gasto', 'Valor (R$)', dinheiro) + campoIni('desc', 'O que foi', 'placeholder="Ex.: Mercado"') + selIni('cat', 'Categoria', cats.map(c => [c, c]), valIni('cat', cat0)) + selIni('forma', 'Como pagou', formas, forma())
      + `<div id="ini_jabox" ${['Crédito', 'Dinheiro', ''].includes(forma()) ? 'hidden' : ''}>${selIni('ja', 'Esse valor já saiu do saldo que você digitou?', [['nao', 'Não, desconte agora'], ['sim', 'Sim, só anote o gasto']], valIni('ja', 'nao'))}</div>`);
    h += btn('Lançar e ver meu mês', () => {
      const v = cents(valIni('gasto')), f = forma(), credito = f === 'Crédito', din = f === 'Dinheiro' && by(db.accounts, 'din'); // dinheiro vivo: o saldo informado foi o do banco, então só anota
      if (!needValor(valIni('gasto')) || !need(v > 0, 'Digite o valor do gasto, ou toque em Pular.') || !need(f, 'Escolha como você pagou.')) return;
      db.expenses.push({ id: uid(), ts: din || (!credito && valIni('ja') === 'sim') ? ((db.snaps[today()] || {}).ts || Date.now()) - 1 : Date.now(), value: v, date: today(), desc: valIni('desc'), cat: valIni('cat', cat0), method: f, cardId: credito ? 'cartao1' : '', accountId: credito ? '' : din ? 'din' : 'principal', n: 1, personId: '' });
      fimIni();
    }, 'pri');
    h += btn('Pular', () => fimIni(), 'add') + btn('Voltar', () => passoIni(2), 'link');
  }
  return h;
}
function fimIni() { ini = {}; db.prefs.tour = true; passoIni(4); mostrarCodigo(); offerBio(); }

/* ---------- código de recuperação: um segundo envelope para a chave dos dados ---------- */
const ALFABETO = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // sem I, L, O e U, que confundem
const novoCodigo = () => [...crypto.getRandomValues(new Uint8Array(28))].map(x => ALFABETO[x & 31]).join('').match(/.{4}/g).join('-');
const limpaCodigo = s => String(s).toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');
/* a chave que abre os dados vem da senha; o envelope guarda essa chave, nunca a senha */
async function chaveCrua(pass, s, it) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: s, iterations: it, hash: 'SHA-256' }, base, 256));
}
async function fazerRec(codigo, pass) {
  const s = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await makeKey(limpaCodigo(codigo), s, ITER), await chaveCrua(pass, salt, iter)));
  return { it: ITER, salt: b64(s), iv: b64(iv), data: b64(d) };
}
async function abrirRec(o, codigo) {
  if (!o || !o.rec) throw new Error('sem codigo');
  const crua = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.rec.iv) }, await makeKey(limpaCodigo(codigo), unb64(o.rec.salt), o.rec.it), unb64(o.rec.data));
  const k = await crypto.subtle.importKey('raw', crua, 'AES-GCM', false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, k, unb64(o.data))));
}
function mostrarCodigo(troca) {
  const d = $('#dlg'), codigo = novoCodigo(), pass = secret;
  d.innerHTML = `<form><h2 style="margin-top:0">Guarde seu código de recuperação</h2>
    ${troca ? '<p class="veredito aviso" style="margin:0 0 12px">O código anterior não vale mais. Guarde este novo.</p>' : ''}<p class="small">Se esquecer a senha, só este código abre os seus dados. Ninguém mais consegue recuperar. Guarde fora deste aparelho.</p>
    <div class="codigo" id="cod">${codigo}</div>
    <div class="acts"><button type="button" id="cp">Copiar</button><button type="button" id="bx">Baixar</button></div>
    <label for="cf">Para o código valer, digite os 4 últimos caracteres</label><input id="cf" autocomplete="off" autocapitalize="characters" maxlength="4" required>
    <p id="cerr" class="neg small" role="alert"></p>
    <button class="pri">Já guardei</button><div class="acts"><button type="button" id="no">Fazer depois</button></div></form>`;
  d.querySelector('#cp').onclick = () => navigator.clipboard.writeText(codigo).then(() => { d.querySelector('#cp').textContent = 'Copiado'; }).catch(() => alert('Não consegui copiar. Anote o código.'));
  d.querySelector('#bx').onclick = () => download('saldo-codigo-de-recuperacao.txt', `Saldo - código de recuperação\r\nGerado em ${br(today())}\r\n\r\n${codigo}\r\n\r\nQuem tiver este código e os seus dados consegue abri-los. Guarde em local seguro.\r\n`, 'text/plain');
  d.querySelector('#no').onclick = () => d.close();
  d.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    if (limpaCodigo(d.querySelector('#cf').value) !== codigo.slice(-4)) { d.querySelector('#cerr').textContent = 'Não confere. Veja o último grupo do código.'; return; }
    const r = await fazerRec(codigo, pass);
    if (locked || secret !== pass) return;
    const era = rec; rec = r; if (!await save()) { if (!locked) rec = era; return; } d.close(); render(); toast('Código de recuperação ativado');
  };
  d.showModal();
}
/* criar outro código pede a senha: quem pega o app aberto não pode gerar o seu */
function pedirCodigo() {
  const d = $('#dlg');
  d.innerHTML = `<form><h2 style="margin-top:0">Código de recuperação</h2><p class="small">${rec ? 'O código atual para de valer quando você confirmar o novo.' : 'Confirme a sua senha para criar o código.'}</p><label for="c0">Sua senha do app</label><input id="c0" type="password" autocomplete="current-password" required><button class="pri">Continuar</button><div class="acts"><button type="button" id="no">Cancelar</button></div></form>`;
  d.querySelector('#no').onclick = () => d.close();
  d.querySelector('form').onsubmit = e => { e.preventDefault(); if (d.querySelector('#c0').value !== secret) return alert('Senha incorreta.'); d.close(); mostrarCodigo(); };
  d.showModal();
}
function telaRecuperar(el, entrar) {
  el.innerHTML = `<form><div class="logo">${svg('cadeado')}</div><h1>Recuperar acesso</h1><p>Digite o código que você guardou e crie uma senha nova.</p>
    <label for="rc">Código de recuperação</label><input id="rc" autocomplete="off" autocapitalize="characters" required>
    <label for="r1">Nova senha (6 dígitos ou mais)</label><input id="r1" type="password" autocomplete="new-password" required><label for="r2">Repita a nova senha</label><input id="r2" type="password" autocomplete="new-password" required>
    <p id="err" role="alert"></p><button class="pri">Recuperar</button><button type="button" class="link" id="volta">Voltar</button></form>`;
  const err = t => el.querySelector('#err').textContent = t;
  el.querySelector('#volta').onclick = () => lockScreen();
  el.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const codigo = el.querySelector('#rc').value, n = el.querySelector('#r1').value, b = el.querySelector('.pri');
    if (n.length < 6) return err('Use 6 dígitos ou mais.');
    if (n !== el.querySelector('#r2').value) return err('As duas senhas estão diferentes.');
    b.disabled = true; err('');
    let dados; try { visto = localStorage.getItem(KEY); dados = await abrirRec(stored(), codigo); } catch (x) { b.disabled = false; return err('Código incorreto. Confira cada grupo.'); }
    db = Object.assign(blank(), dados); await setPassword(n);
    rec = await fazerRec(codigo, n); // o código usado vale até a pessoa confirmar o novo
    if (!await save()) return lockScreen();
    localStorage.removeItem(BIO); entrar(); mostrarCodigo(true);
  };
}
function apagarTudo() {
  if (!sure('Apagar TODOS os seus dados deste aparelho? Isso não pode ser desfeito. Só um backup recupera.') || !sure('Última confirmação: apagar tudo agora?')) return;
  key = null; // impede uma gravação nova de trazer os dados de volta
  queue = queue.then(() => { Object.keys(localStorage).filter(k => k === KEY || k.startsWith(KEY + '_')).forEach(k => localStorage.removeItem(k)); lockScreen(); });
}
