/* Versão de teste: Dívidas com juros, até quando vão as parcelas e simulador de impacto.
   Os cálculos ficam no core.js; aqui só há telas. */

/* ---------- Dívidas ---------- */
const mesCurto = m => MES[+m.slice(5, 7) - 1].slice(0, 3).toLowerCase() + '/' + m.slice(0, 4);
const pctBr = (v, c = 2) => v.toLocaleString('pt-BR', { maximumFractionDigits: c }) + '%';
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const lerPct = t => Number(String(t).replace('%', '').replace(',', '.').trim() || 0);
const TIPOS = ['Empréstimo', 'Financiamento', 'Imóvel na planta', 'Terreno ou lote', 'Crediário ou carnê', 'Consignado', 'Fatura ou cheque especial', 'Acordo', 'Pessoa', 'Outra'];
const CHEQUE = 'Fatura ou cheque especial';
/* índice em 12 meses: o buscado no Banco Central ou, sem internet, a última referência conhecida */
const REF_INDICES = { ate: { incc: '2026-12', igpm: '2026-12', tr: '2026-12', inccdi: '2026-11', ipca: '2026-11', inpc: '2026-11' }, v: { incc: 6.78, inccdi: 6.65, igpm: 6.73, ipca: 4.82, inpc: 4.89, tr: 1.95 } };
function anoIndice(k) {
  const s = (mercado.indices || {})[k], ate = s && Object.keys(s).sort().pop(), v = ate ? acumulado12(s, ate) : null;
  return v === null ? { v: REF_INDICES.v[k] || 0, ate: REF_INDICES.ate[k] || '2026-11' } : { v, ate };
}
const OP_REAJUSTE = [['', 'Não, a parcela é sempre a mesma'], ['incc', 'INCC-M (imóvel na planta)'], ['inccdi', 'INCC-DI (imóvel na planta)'], ['igpm', 'IGP-M'], ['ipca', 'IPCA (inflação)'], ['inpc', 'INPC'], ['tr', 'TR (financiamento de banco)'], ['fixo', 'Uma porcentagem escrita no contrato']];
const quandoReajusta = d => d.freq === 'ano' ? 'uma vez por ano' : 'todo mês';
/* mostra só os campos do reajuste que valem para a escolha e explica o efeito em reais */
function previaReajuste() {
  const d = $('#dlg'), v = k => d.querySelector('#f_' + k), e = document.createElement('div');
  e.className = 'best'; e.id = 'previaReaj'; e.setAttribute('aria-live', 'polite'); e.style.marginTop = '12px'; v('reaj').after(e);
  const ver = (k, sim) => { v(k).style.display = sim ? '' : 'none'; d.querySelector(`label[for=f_${k}]`).style.display = sim ? '' : 'none'; };
  const f = () => {
    const k = v('idx').value, fixo = k === 'fixo', ano = v('freq').value === 'ano', p = cents(v('parcela').value);
    const sabe = v('calc').value; ver('parcela', sabe !== 'parcela'); ver('n', sabe !== 'n'); ver('taxa', sabe !== 'juros'); ver('per', sabe !== 'juros'); // some o que o app vai calcular
    ver('freq', !!k); ver('reajMes', k && ano); ver('reaj', !!k); e.style.display = k ? '' : 'none';
    if (!k) return;
    const r = fixo ? null : anoIndice(k), txt = v('reaj').value.trim(), pct = txt ? lerPct(txt) : r ? Math.max(0, r.v) : 0;
    e.innerHTML = `<span>${r ? `O ${INDICES[k].nome} somou <b>${pctBr(r.v)}</b> em 12 meses, até ${mesCurto(r.ate)}. ` : ''}${pct > 0 && p > 0 && v('calc').value !== 'parcela' ? `Subindo ${pctBr(pct)} ao ano, a parcela de ${brlRaw(p)} vira cerca de <b>${brlRaw(Math.round(p * (1 + pct / 100)))}</b> em 12 meses. ` : ''}${ano ? '' : 'Reajuste todo mês só é permitido em contrato de imóvel de 36 meses ou mais. Confira no seu.'}</span>`;
  };
  ['idx', 'freq', 'reaj', 'parcela', 'calc'].forEach(k => { v(k).addEventListener('input', f); v(k).addEventListener('change', f); }); f();
}
function editDebt(d, pre) {
  const s = d && d.start ? situacaoDivida(d) : null;
  const n = s ? { ...d, ...estadoDivida(d, today(), s), n: s.faltam, prox: s.prox || '' } : d ? { name: d.name, tipo: 'Outra', saldo: Math.max(0, d.total - d.paid), n: d.months, taxa: 0, calc: 'parcela' }
    : { name: '', tipo: 'Empréstimo', saldo: 0, n: '', taxa: '', calc: 'juros', ...pre };
  form(d ? 'Editar dívida' : 'Nova dívida', [
    { k: 'name', label: 'Nome (ex.: Empréstimo do banco)', value: n.name }, { k: 'tipo', label: 'Tipo', type: 'select', value: n.tipo, options: TIPOS.map(t => [t, t === 'Pessoa' ? 'Pessoa (eu devo a ela)' : t]) },
    { k: 'saldo', label: 'Quanto falta para quitar hoje (R$). Não sabe? Deixe vazio', type: 'money', value: n.saldo },
    { k: 'calc', label: 'O que você não sabe? O app calcula', type: 'select', value: n.calc, options: [['juros', 'Os juros'], ['parcela', 'O valor da parcela'], ['n', 'Quantas parcelas faltam']] },
    { k: 'parcela', label: 'Valor da parcela (R$)', type: 'money', value: n.parcela }, { k: 'n', label: 'Parcelas que faltam', type: 'number', value: n.n },
    { k: 'taxa', label: 'Juros em % (ex.: 2,9 · sem juros = 0)', value: n.taxa === '' ? '' : String(+(+n.taxa || 0).toFixed(4)).replace('.', ',') }, { k: 'per', label: 'Esses juros são', type: 'select', value: 'mes', options: [['mes', 'ao mês'], ['ano', 'ao ano']] },
    { k: 'idx', label: 'Tem reajuste além dos juros?', type: 'select', value: n.idx || '', options: OP_REAJUSTE },
    { k: 'freq', label: 'De quanto em quanto tempo reajusta?', type: 'select', value: n.freq || 'mes', options: [['mes', 'Todo mês'], ['ano', 'Uma vez por ano']] },
    { k: 'reajMes', label: 'Mês do próximo reajuste', type: 'month', value: n.idx && n.freq === 'ano' ? n.reajMes : addM(today().slice(0, 7), 12) },
    { k: 'reaj', label: 'Quanto deve subir por ano, em % (vazio = igual aos últimos 12 meses)', value: n.idx && !n.reajAuto ? String(+n.reaj || 0).replace('.', ',') : '' },
    { k: 'prox', label: 'Próxima parcela vence em', type: 'date', value: n.prox || dayIn(addM(today().slice(0, 7), 1), +today().slice(8)) }, { k: 'accountId', label: 'Sai de qual conta', type: 'select', value: n.accountId, options: opts(db.accounts) },
    { k: 'folha', label: 'Já vem descontada do salário ou benefício (não tira da conta de novo)', type: 'checkbox', value: !!n.folha }
  ], o => {
    if (!need(o.name, 'Dê um nome para a dívida.')) return false;
    if (o.tipo === CHEQUE) {
      const neg = !d && db.accounts.find(a => !a.off && balance(db, today(), a.id) < 0);
      if (neg && !sure(`A conta ${neg.name} já está negativa. Se esta dívida é esse mesmo valor, ele já está descontado do saldo e contaria duas vezes. Cadastrar mesmo assim?`)) return false;
      if (o.saldo > 0 && !o.n && !(o.parcela > 0)) Object.assign(o, { n: 1, parcela: o.saldo, calc: 'juros' }); // sem parcelas: paga tudo de uma vez
    }
    if (!o.saldo && o.parcela > 0 && Number.isInteger(o.n) && o.n >= 1 && o.n <= 600) {
      if (!sure(`Sem o valor para quitar, vou contar ${o.n} × ${brlRaw(o.parcela)} = ${brlRaw(o.n * o.parcela)}, como se não houvesse juros. Se o credor informar outro valor, é só editar. Continuar?`)) return false;
      Object.assign(o, { saldo: o.n * o.parcela, calc: 'juros' });
    }
    if (!need(o.name && o.saldo > 0, 'Preencha quanto falta para quitar. Não sabe? Deixe vazio e preencha a parcela e quantas faltam.') || !need(o.prox && o.prox >= today(), 'A próxima parcela precisa ser de hoje em diante.')) return false;
    if (!need(!(d && db.fixedPaid[`div-${d.id}|${o.prox.slice(0, 7)}`]), 'A parcela desse mês já foi paga. Escolha o mês seguinte.')) return false;
    const reajuste = { idx: '', freq: '', reajMes: '', reaj: 0, reajAuto: false, ind: {} };
    if (o.idx) {
      const reaj = o.reaj ? lerPct(o.reaj) : o.idx === 'fixo' ? NaN : +Math.max(0, anoIndice(o.idx).v).toFixed(2);
      if (!need(reaj >= 0 && reaj <= 100, o.idx === 'fixo' && !o.reaj ? 'Digite a porcentagem de reajuste que está no contrato.' : 'Confira o reajuste: de 0 a 100% ao ano.')) return false;
      if (!need(o.freq !== 'ano' || (/^\d{4}-\d{2}$/.test(o.reajMes) && o.reajMes >= today().slice(0, 7)), 'Escolha o mês do próximo reajuste, de agora em diante.')) return false;
      const igual = d && d.idx === o.idx && d.freq === o.freq; // mesmo índice: o que já saiu oficialmente continua valendo
      Object.assign(reajuste, { idx: o.idx, freq: o.freq, reajMes: o.freq === 'ano' ? o.reajMes : '', reaj, reajAuto: o.idx !== 'fixo' && !o.reaj, ind: igual ? d.ind || {} : {} });
    }
    let taxa = lerPct(o.taxa), { parcela, n: q } = o;
    if (o.calc !== 'n' && !need(Number.isInteger(q) && q >= 1 && q <= 600, q ? 'Parcelas que faltam: de 1 a 600.' : 'Faltou dizer quantas parcelas faltam. Não sabe? Em "O que você não sabe?", escolha Quantas parcelas faltam.')) return false;
    if (o.calc !== 'parcela' && !need(parcela > 0, 'Digite o valor da parcela.')) return false;
    if (!need(o.calc === 'juros' || o.taxa !== '', 'Digite os juros. Se não tiver, digite 0. Não sabe? Em "O que você não sabe?", escolha Os juros.')) return false;
    if (o.calc === 'juros') {
      taxa = taxaDe(o.saldo, parcela, q);
      if (!need(taxa !== null, `${q} parcelas de ${brlRaw(parcela)} não cobrem ${brlRaw(o.saldo)}. Confira os valores.${/Imóvel|Terreno/.test(o.tipo) ? ' O valor pago na entrega das chaves vai em outra dívida, com 1 parcela.' : ''}`)) return false;
    } else {
      if (!need(taxa >= 0 && taxa <= (o.per === 'ano' ? 5000 : 100), 'Confira os juros informados.')) return false;
      if (o.per === 'ano') taxa = taxaMensal(taxa);
      if (o.calc === 'parcela') parcela = parcelaPrice(o.saldo, taxa, q);
      else {
        q = numParcelas(o.saldo, taxa, parcela);
        if (!need(q || parcela <= Math.round(o.saldo * taxa / 100), 'Passaria de 600 parcelas. Confira o valor da parcela.')) return false;
        if (!need(q, `Essa parcela não paga nem os juros do mês (${brlRaw(Math.round(o.saldo * taxa / 100))}). Assim a dívida nunca termina.`)) return false;
      }
    }
    if (taxa > 20 && !(d && Math.abs(d.taxa - taxa) < .01) && !sure(`Isso dá juros de ${pctBr(taxa)} ao mês, muito acima do comum. Confira o valor para quitar, a parcela e quantas faltam. Salvar assim mesmo?`)) return false;
    const dia = s && o.prox === s.prox ? d.day : +o.prox.slice(8), x = d || { id: uid() };
    Object.assign(x, { name: o.name, tipo: o.tipo, calc: o.calc, saldo: o.saldo, orig: Math.max(o.saldo, (d && (d.orig || d.total)) || 0), taxa, parcela, n: q, start: o.prox.slice(0, 7), day: dia, accountId: o.accountId, folha: !!o.folha, base: n.base && o.saldo === n.saldo && o.parcela === n.parcela ? n.base : today().slice(0, 7), ...reajuste });
    if (!d) db.debts.push(x);
    gravarDivida(db, x); if (!demo) atualizarIndices(db, mercado.indices || {}); applyDue(db);
  }, d && (() => sure('Remover a dívida? O que já foi pago continua no histórico.') && tirarDivida(d)));
  previaReajuste();
  const g = $('#dlg'), tp = g.querySelector('#f_tipo'), fo = g.querySelector('#f_folha');
  if (!d) tp.addEventListener('change', () => { // o tipo já sugere o que costuma vir junto
    fo.checked = tp.value === 'Consignado';
    const x = g.querySelector('#f_idx'); if (tp.value === 'Imóvel na planta' && !x.value) { x.value = 'incc'; x.dispatchEvent(new Event('change')); }
  });
}
const tirarDivida = d => { gravarDivida(db, { ...d, saldo: 0, n: 0 }); db.debts = db.debts.filter(y => y !== d); return true; };
function verDivida(d) {
  const s = situacaoDivida(d), g = $('#dlg');
  const linhas = s.rows.map(r => `<tr><td>${mesCurto(r.date)}</td><td>${money(r.parcela)}</td><td>${money(r.juros)}</td>${d.idx ? `<td>${money(r.corr)}</td>` : ''}<td>${money(r.saldo)}</td></tr>`).join('');
  const dica = '<span>Digite um valor para ver quanto economiza.</span>';
  g.innerHTML = `<h2 style="margin-top:0">${esc(d.name)}</h2>` + row('Falta para quitar', `<b>${brl(s.saldo)}</b>`) + row('Juros', `${pctBr(d.taxa)} ao mês<br><span class="small">${pctBr(((1 + d.taxa / 100) ** 12 - 1) * 100, 1)} ao ano</span>`)
    + row('Até o fim você ainda paga', brl(s.total)) + row('Só de juros', `<b class="neg">${brl(s.juros)}</b>`)
    + (d.idx && s.faltam ? row(`Só de reajuste<br><span class="small">${INDICES[d.idx]?.nome || 'Reajuste'}, ${quandoReajusta(d)}</span>`, `<b class="neg">${brl(s.corr)}</b><br><span class="small">previsão</span>`) + row(`Parcela agora<br><span class="small">e a última, em ${mesCurto(s.fim)}</span>`, `${brl(s.parcela)}<br><b>${brl(s.rows[s.rows.length - 1].parcela)}</b>`) : '')
    + row('Termina em', s.fim ? mesCurto(s.fim) : 'quitada') + (d.idx && s.faltam ? `<div class="small">Previsão com ${pctBr(+d.reaj || 0)} ao ano. ${d.idx === 'fixo' ? '' : 'Quando o índice oficial sai, o app troca a previsão por ele. '}Se o boleto vier diferente, toque em Editar dívida e coloque os valores dele.</div>` : '')
    + (s.faltam ? `<h2>E se eu pagar um valor extra?</h2><label for="extra" style="margin-top:0">Valor extra hoje (R$)</label><input id="extra" inputmode="decimal" placeholder="0,00"><div id="extrares" class="best" style="margin-top:12px">${dica}</div>` + btn('Registrar pagamento extra', () => {
      const v = cents(g.querySelector('#extra').value);
      if (!need(v > 0 && v <= s.saldo, `Digite um valor até ${brlRaw(s.saldo)}.`)) return;
      if (!sure(`Registrar ${brlRaw(v)} pago hoje, saindo de ${nameOf(db.accounts, d.accountId)}? O app só anota: faça o pagamento com o credor.`)) return;
      const a = anteciparDivida(d, v);
      db.expenses.push({ id: uid(), ts: Date.now(), value: v, date: today(), desc: 'Extra: ' + d.name, cat: db.cats.includes('Dívidas') ? 'Dívidas' : 'Geral', method: 'Pix', cardId: '', accountId: d.accountId, n: 1, personId: '' });
      Object.assign(d, { saldo: a.saldo, n: a.faltam, start: s.prox.slice(0, 7), calc: 'n', ...(d.idx && a.saldo ? { parcela: a.parcela, base: a.base, reajMes: a.reajMes } : {}) });
      gravarDivida(db, d); g.close(); commit();
    }, 'add') + `<details class="passos"><summary>Ver mês a mês</summary><div class="scroll"><table><tr><th>Mês</th><th>Parcela</th><th>Juros</th>${d.idx ? '<th>Reaj.</th>' : ''}<th>Falta</th></tr>${linhas}</table></div></details>` : '')
    + btn('Editar dívida', () => { g.close(); editDebt(d); }, 'pri') + btn('Fechar', () => g.close(), 'add');
  const campo = g.querySelector('#extra');
  if (campo) campo.addEventListener('input', () => {
    const v = cents(campo.value), r = g.querySelector('#extrares');
    if (!(v > 0)) r.innerHTML = dica;
    else if (v >= s.saldo) r.innerHTML = `<span>Com <b>${brl(s.saldo)}</b> você quita hoje e deixa de pagar <b>${brl(s.juros + s.corr)}</b> de juros${d.idx ? ' e reajuste' : ''}.</span>`;
    else { const a = anteciparDivida(d, v); r.innerHTML = a.economia <= 0 ? `<span>Sem juros, adiantar não economiza: só termina <b>${a.meses ? plural(a.meses, 'mês', 'meses') + ' antes' : 'no mesmo mês'}</b>, em ${mesCurto(a.fim)}. Vale se o credor der desconto.</span>` : `<span>Economiza <b>${brl(a.economia)}</b> de juros${d.idx ? ' e reajuste,' : ''} e termina <b>${a.meses ? plural(a.meses, 'mês', 'meses') + ' antes' : 'no mesmo mês'}</b>, em ${mesCurto(a.fim)}.</span>`; }
  });
  g.showModal();
}
function vDividas() {
  const l = db.debts.map(d => ({ d, s: d.start ? situacaoDivida(d) : null })), at = l.filter(x => x.s && x.s.faltam), renda = rendaMensal(db);
  const soma = f => at.reduce((t, x) => t + f(x), 0), mes = soma(x => x.s.parcela), maior = at.length > 1 ? at.reduce((a, b) => b.d.taxa > a.d.taxa ? b : a) : null;
  let h = '<h1>Dívidas</h1>';
  if (!l.length) return h + box('<h2>Nenhuma dívida cadastrada</h2><p>Tem empréstimo, financiamento ou acordo? Cadastre para ver quanto paga de juros e em que mês fica livre.</p>') + btn('+ Nova dívida', () => editDebt(), 'pri') + '<p class="small">Compra parcelada no cartão fica em Parceladas, para não contar duas vezes. Alguém deve para você? Use Por Fora.</p>' + btn('Abrir Por Fora', () => go('fora'), 'add');
  if (at.length) h += `<div class="hero">Falta para quitar tudo<b class="big">${brl(soma(x => x.s.saldo))}</b><span class="soft">Livre em ${mesCurto(at.map(x => x.s.fim).sort().pop())}, se nada mudar</span></div>
    <div class="kpis"><div class="box"><span class="small">Parcelas por mês</span><b>${brl(mes)}</b></div><div class="box"><span class="small">Juros até o fim</span><b class="neg">${brl(soma(x => x.s.juros))}</b></div>${at.some(x => x.d.idx) ? `<div class="box"><span class="small">Reajuste até o fim (previsão)</span><b class="neg">${brl(soma(x => x.s.corr))}</b></div>` : ''}</div>`
    + (renda ? box(bar(mes, renda, `${brl(mes)} de ${brl(renda)} de renda`)) : '');
  if (maior && maior.d.taxa > 0) h += `<div class="best" style="margin:0 0 12px"><span>Os juros mais altos são de <b>${esc(maior.d.name)}</b> (${pctBr(maior.d.taxa)} ao mês). Pagamento extra nela é o que mais economiza por real pago.</span></div>`;
  h += boxSobra(true);
  h += '<div class="grid">' + l.map(({ d, s }) => box(!s ? row(`<b>${esc(d.name)}</b><br><span class="small">Complete com juros e data</span>`, brl(d.total - d.paid)) + btn('Completar', () => editDebt(d), 'add')
    : row(`<b>${esc(d.name)}</b><br><span class="small">${esc(d.tipo)} · ${d.taxa > 0 ? pctBr(d.taxa) + ' ao mês' : 'sem juros'}${d.idx ? ` · reajuste ${INDICES[d.idx]?.nome || ''} ${quandoReajusta(d)}` : ''}</span>`, `<b>${brl(s.saldo)}</b><br><span class="small">falta</span>`) + bar(Math.max(0, d.orig - s.saldo), d.orig, s.faltam ? 'já quitado' : 'Quitada', true)
      + (s.faltam ? row('Parcela', `${brl(s.parcela)}<br><span class="small">próxima ${br(s.prox)}</span>`) + row('Termina em', `<b>${mesCurto(s.fim)}</b><br><span class="small">${plural(s.faltam, 'parcela', 'parcelas')}</span>`) : '')
      + `<div class="acts">${btn('Ver detalhes', () => verDivida(d))}${s.faltam ? '' : btn('Tirar da lista', () => { tirarDivida(d); commit(); })}</div>`)).join('') + '</div>';
  return h + btn('+ Nova dívida', () => editDebt(), 'pri') + btn('Simular um novo empréstimo ou compra', () => go('simular'), 'add');
}

/* ---------- Parceladas: até quando vão ---------- */
function linhaParcelas(abertas) {
  const mes = {}; let ultimo = '';
  abertas.forEach(x => x.l.filter(c => !c.paid).forEach(c => { const m = c.due.slice(0, 7); mes[m] = (mes[m] || 0) + c.v; if (m > ultimo) ultimo = m; }));
  if (!ultimo) return '';
  const l = []; for (let m = Object.keys(mes).sort()[0]; m <= ultimo; m = addM(m, 1)) l.push([m, mes[m] || 0]);
  const max = Math.max(...l.map(x => x[1]));
  const linha = ([m, v]) => { const fim = abertas.filter(x => (x.g.ultima || '').slice(0, 7) === m); return `<div class="linha"><span>${mesCurto(m)}</span><i><b style="width:${Math.max(2, Math.round(v / max * 100))}%"></b></i><span>${brl(v)}</span>${fim.length ? `<small>termina: ${fim.map(x => esc(x.e.desc || x.e.cat)).join(', ')}</small>` : ''}</div>`; };
  return box(head('Até quando vão as parcelas') + `<p class="lead">A última é em <b>${mesCurto(ultimo)}</b>.</p>` + l.slice(0, 12).map(linha).join('') + (l.length > 12 ? `<details class="passos"><summary>Ver os outros ${l.length - 12} meses</summary>${l.slice(12).map(linha).join('')}</details>` : ''));
}

/* ---------- Simulador: quanto uma compra afeta a sua vida ---------- */
const simVazio = () => ({ value: '', n: '10', taxa: '', onde: '', ver: false });
let sim = simVazio();
document.addEventListener('input', e => { const k = e.target.dataset.sim; if (!k || sim[k] === e.target.value) return; sim[k] = e.target.value; if (sim.ver) { sim.ver = false; const r = $('#simres'); if (r) r.innerHTML = ''; } });
function abrirSimulador(valor, n, onde) { sim = { ...simVazio(), value: valor || '', n: String(n || 10), onde: onde || '', ver: cents(valor || '') > 0 }; go('simular'); }
function vSimular() {
  const cartoes = opts(db.cards);
  if (sim.onde !== 'conta' && !cartoes.some(c => c[0] === sim.onde)) sim.onde = cartoes.length ? cartoes[0][0] : 'conta';
  return '<h1>Cabe no meu bolso?</h1>'
    + `<div class="hero"><label for="sv" style="margin-top:0">Valor (R$)</label><input id="sv" inputmode="decimal" placeholder="0,00" value="${esc(sim.value)}" data-sim="value"><div class="two"><div><label for="sn">Parcelas</label><input id="sn" inputmode="numeric" maxlength="2" value="${esc(sim.n)}" data-sim="n"></div><div><label for="st">Juros % ao mês</label><input id="st" placeholder="0" value="${esc(sim.taxa)}" data-sim="taxa"></div></div></div>
    <label>Como vai pagar</label>${chips([...cartoes, ['conta', 'Boleto ou empréstimo']], sim.onde, v => sim.onde = v)}`
    + btn('Ver o impacto', () => {
      if (!need(cents(sim.value) > 0, 'Digite o valor.') || !need(/^\d+$/.test(sim.n) && +sim.n >= 1 && +sim.n <= 48, 'Parcelas de 1 a 48.')) return;
      const t = lerPct(sim.taxa); if (!need(t >= 0 && t <= 100, 'Confira os juros ao mês.')) return;
      sim.ver = true; render(); $('#simres').scrollIntoView({ block: 'start' });
    }, 'pri') + `<div id="simres">${sim.ver ? resultadoSim() : ''}</div>`;
}
function resultadoSim() {
  const valor = cents(sim.value), n = Math.max(1, Math.min(48, Math.floor(+sim.n) || 1)), taxa = lerPct(sim.taxa) || 0, card = by(db.cards, sim.onde);
  const r = simularCompra(db, { valor, n, taxa, cardId: card ? card.id : '' }), ult = r.parcelas[n - 1];
  const pior = r.meses.filter((m, i) => i && m.nova > 0).reduce((a, m) => !a || m.sobraDepois < a.sobraDepois ? m : a, null);
  const dia = firstNegative([...r.ev, ...r.parcelas.map(p => ({ date: p.date, v: -p.v, type: 'saida', ts: Date.now() + 1 }))].sort((a, b) => a.date.localeCompare(b.date)));
  const livre = card && card.limit ? card.limit - limitUsed(db, card.id, today()) : null, semLimite = livre !== null && livre < r.total;
  const [cls, t, x] = semLimite && !['ja', 'nega'].includes(r.status) ? ['ruim', 'Não passa no limite', `Faltam ${brl(r.total - livre)} de limite no ${esc(card.name)}.`]
    : !card && n === 1 && r.status === 'cabe' ? ['bom', 'Dá para pagar hoje', `Depois de pagar, ficam ${tot(balance(db, today()) - r.total)} na conta. Confira se isso cobre um imprevisto.`] : {
    semrenda: ['aviso', 'Falta a sua renda', 'Cadastre o salário em Fixas para o app dizer se cabe. Os valores abaixo contam só as saídas.'],
    ja: ['ruim', 'Não cabe agora', `Seu saldo previsto já fica negativo em ${mesCurto(r.negAntes || r.meses[0].m)}, mesmo sem essa compra.`],
    nega: ['ruim', 'Não cabe', `Com ela, o saldo previsto fica negativo em ${mesCurto(r.negDepois || r.meses[0].m)}.`],
    aperta: ['aviso', 'Cabe, mas aperta', `Em ${plural(r.apertados, 'mês', 'meses')} você gasta mais do que recebe e usa o que tem guardado.`],
    cabe: ['bom', 'Cabe no seu bolso', 'Pelo que está lançado, o saldo continua positivo e ainda sobra em todos os meses.']
  }[r.status];
  let h = `<div class="veredito ${cls}" role="status"><b>${t}</b><span>${x}</span></div>`;
  const semGasto = !gastoTipico(db); if (semGasto && r.renda) h += '<div class="box alert"><b>Conta otimista:</b> ainda não há mês completo de gastos do dia a dia, como mercado e transporte. A sobra real será menor.</div>';
  if (r.status === 'semrenda') h += btn('Cadastrar minha renda', () => editFixed(null, true), 'add');
  if (dia && ['cabe', 'aperta'].includes(r.status)) h += `<div class="box alert"><b>Atenção ao dia:</b> o saldo pode ficar negativo em ${br(dia.date)}, antes de o dinheiro do mês entrar.</div>`;
  h += box(row(n > 1 ? 'Parcela por mês' : 'Você paga', `<b class="big-lim">${brl(ult.v)}</b>`) + (n > 1 ? row('Vai de', `${mesCurto(r.parcelas[0].date)} até <b>${mesCurto(ult.date)}</b>`) : row('Sai em', br(ult.date))) + (taxa > 0 ? row('Total com juros', brl(r.total)) + row('Só de juros', `<b class="neg">${brl(r.total - valor)}</b>`) : ''));
  if (pior && r.renda) h += '<h2>No mês mais apertado</h2>' + `<div class="kpis"><div class="box"><span class="small">Sobra em ${mesCurto(pior.m)}</span><b class="${pior.sobraAntes < 0 ? 'neg' : 'pos'}">${brl(pior.sobraAntes)}</b></div><div class="box"><span class="small">Com a compra</span><b class="${pior.sobraDepois < 0 ? 'neg' : 'pos'}">${brl(pior.sobraDepois)}</b></div></div>`;
  if (r.renda) h += box(head('Renda já comprometida') + bar(r.comprometido, r.renda, 'Hoje: ' + brl(r.comprometido)) + bar(r.comprometido + r.novaRef, r.renda, 'Com a compra: ' + brl(r.comprometido + r.novaRef)) + `<div class="small">Contas fixas, faturas e dívidas de ${mesCurto(r.ref)}, sobre renda de ${brl(r.renda)}.</div>`);
  if (card && card.limit) { const livre = card.limit - limitUsed(db, card.id, today()); h += box(row(`Limite livre no ${esc(card.name)}`, brl(livre)) + row('Depois da compra', `<b class="${livre < r.total ? 'neg' : ''}">${brl(livre - r.total)}</b>`)); }
  const tabela = r.meses.map(m => `<tr><td>${mesCurto(m.m)}</td><td>${m.nova ? money(m.nova) : '—'}</td><td class="${m.sobraDepois < 0 ? 'neg' : ''}">${db.prefs.hide ? '••' : money(m.sobraDepois)}</td><td class="${aberto && m.depois < 0 ? 'neg' : ''}">${totN(m.depois, money)}</td></tr>`).join('');
  h += box(head('Mês a mês com a compra') + (aberto ? lineChart(r.meses.slice(0, 6).map(m => ({ l: mesCurto(m.m).slice(0, 3), v: m.depois }))) : '') + `<div class="scroll"><table><tr><th>Mês</th><th>Nova</th><th>Sobra</th><th>Saldo</th></tr>${tabela}</table></div><p class="small">O primeiro mês conta só de hoje em diante. ${semGasto ? 'Ainda não inclui os gastos do dia a dia.' : 'Inclui uma estimativa dos gastos do dia a dia, tirada dos últimos meses.'} É uma previsão: o que não está lançado muda o resultado.</p>` + (aberto ? '' : botaoSaldo()));
  return h + btn(card ? 'Vou comprar: lançar despesa' : n === 1 ? 'Lançar despesa' : 'Cadastrar como dívida', () => {
    if (card || n === 1) { exp = { ...newExp(), value: money(r.total), n, ...(card ? { cardId: card.id } : { method: 'Pix' }) }; go('lancar'); toast('Confira e toque em Lançar despesa'); }
    else { go('dividas'); editDebt(null, { saldo: valor, n, taxa, calc: 'parcela', parcela: r.parcelas[0].v, prox: r.parcelas[0].date }); }
  }, 'add') + btn('Limpar simulação', () => { sim = simVazio(); render(); scrollTo(0, 0); }, 'link');
}
/* resumo no Início */
function boxCompromissos(invs) {
  const prox = addM(today().slice(0, 7), 1), soma = l => l.reduce((s, x) => s + x, 0);
  const abertas = invs.flatMap(i => i.items.filter(c => !c.paid && /^\d+\/\d+$/.test(c.part || '')).map(c => ({ v: c.v, due: i.due })));
  const div = db.debts.filter(d => d.start).map(d => situacaoDivida(d)).filter(s => s.faltam);
  if (!abertas.length && !div.length) return '';
  const mp = abertas.map(c => c.due.slice(0, 7)).filter(m => m >= prox).sort()[0] || prox, p = soma(abertas.filter(c => c.due.slice(0, 7) === mp).map(c => c.v)), d = soma(div.flatMap(s => s.rows.filter(r => r.date.slice(0, 7) === prox).map(r => r.parcela)));
  return box(head('Parcelas e dívidas') + (abertas.length ? row(`Parceladas em ${mesCurto(mp)}<br><span class="small">vão até ${mesCurto(abertas.map(c => c.due).sort().pop())}</span>`, `<b>${brl(p)}</b>`) : '') + (div.length ? row(`Dívidas em ${mesCurto(prox)}<br><span class="small">vão até ${mesCurto(div.map(s => s.fim).sort().pop())}</span>`, `<b>${brl(d)}</b>`) : '') + `<div class="acts">${btn('Parceladas', () => go('parcelas'))}${btn('Dívidas', () => go('dividas'))}</div>`);
}
