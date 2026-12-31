/* Simulador de investimentos: contas no começo, telas depois. É só simulação: o app não aplica dinheiro nem indica produto.
   Valores em centavos. Primeiro depósito no mês "ini"; o resultado de n meses conta o que cada depósito rendeu até lá. */

/* ---------- contas ---------- */
const MAX_MESES = 600;
/* rendimento bruto ao ano, em %. m: { cdi, selic, ipca, tr } em % ao ano */
function taxaInvest(op, m) {
  const f = x => 1 + (x || 0) / 100;
  if (op.tipo === 'selic') return (f(m.cdi) * f(op.taxa) - 1) * 100; // o título segue a Selic efetiva, que anda junto do CDI
  if (op.tipo === 'ipca') return (f(m.ipca) * f(op.taxa) - 1) * 100;
  if (op.tipo === 'cdb') return ((1 + (f(m.cdi) ** (1 / 252) - 1) * op.taxa / 100) ** 252 - 1) * 100;
  if (op.tipo === 'poup') return ((m.selic > 8.5 ? 1.005 ** 12 : f(m.selic * .7)) * f(m.tr) - 1) * 100;
  return op.taxa;
}
/* imposto só sobre o ganho, pela idade de cada depósito */
const irMeses = n => aliquota({}, Math.round(n * 365 / 12)) / 100;
/* quanto entra em cada mês: valor mensal com reajuste a cada 12 meses, somas mensais que começam depois e depósitos avulsos */
function depositos(o, n) {
  const l = []; let mensal = o.mensal || 0;
  for (let k = 0; k < n; k++) {
    if (k && k % 12 === 0) mensal = o.reajTipo === 'pct' ? mensal * (1 + o.reaj / 100) : o.reajTipo === 'valor' ? mensal + o.reaj : mensal;
    const ym = addM(o.ini, k);
    l.push(Math.round(mensal) + (k ? 0 : o.inicial || 0) + (o.somas || []).filter(s => s.desde <= ym).reduce((t, s) => t + s.v, 0) + (o.avulsos || []).filter(a => +ym.slice(5) === a.mes).reduce((t, a) => t + a.v, 0));
  }
  return l;
}
/* o: { ini, inicial, mensal, reajTipo, reaj, somas, avulsos, taxa, isento, custodia ('' | 'todo' | 'selic'), ipca }.
   Com "meta", para no primeiro mês em que o valor líquido alcança a meta. */
function projetar(o, n = MAX_MESES, meta = 0) {
  const dep = depositos(o, n), i = (1 + o.taxa / 100) ** (1 / 12), infl = (1 + (o.ipca || 0) / 100) ** (1 / 12), pot = [1], ir = [0], rows = [];
  let aportado = 0, bruto = 0, custo = 0;
  for (let k = 1; k <= n; k++) {
    pot[k] = pot[k - 1] * i; ir[k] = o.isento ? 0 : irMeses(k);
    aportado += dep[k - 1]; bruto = (bruto + dep[k - 1]) * i;
    if (o.custodia) custo += Math.max(0, bruto - (o.custodia === 'selic' ? 1e6 : 0)) * .002 / 12;
    let imposto = 0;
    for (let j = 0; j < k; j++) if (dep[j]) { const idade = k - j; imposto += Math.max(0, dep[j] * (pot[idade] - 1)) * ir[idade]; }
    const liquido = Math.round(bruto - imposto - custo);
    rows.push({ m: addM(o.ini, k), deposito: dep[k - 1], aportado, bruto: Math.round(bruto), imposto: Math.round(imposto), custo: Math.round(custo), liquido, real: Math.round(liquido / infl ** k) });
    if (meta && liquido >= meta) break;
  }
  return rows;
}
function tempoMeta(o, meta) {
  if (meta <= 0) return null;
  if ((o.inicial || 0) >= meta) return { meses: 0, m: o.ini };
  const r = projetar(o, MAX_MESES, meta), u = r[r.length - 1];
  return u.liquido >= meta ? { meses: r.length, m: u.m, row: u } : null;
}
/* 13º: a primeira metade sai até 30/11 e a segunda até 20/12 */
const avulsos13 = (valor, modo) => !valor || !modo ? [] : modo === 'metade' ? [{ mes: 11, v: Math.round(valor / 2) }] : [{ mes: 11, v: Math.round(valor / 2) }, { mes: 12, v: valor - Math.round(valor / 2) }];
/* metade de cada aumento de renda, somada todo mês a partir do ano seguinte */
function somasAumento(renda, pct, ini) {
  const l = []; let r = renda;
  if (renda > 0 && pct > 0) for (let a = 1; a < MAX_MESES / 12; a++) { const nova = r * (1 + pct / 100); l.push({ desde: addM(ini, a * 12), v: Math.round((nova - r) / 2) }); r = nova; }
  return l;
}
/* parcelas do cartão e dívidas que terminam: último mês e quanto deixa de sair. O que outra pessoa paga não conta. */
function fimParcelas(db) {
  const l = [];
  invoices(db).forEach(f => f.items.forEach(c => {
    const p = /^(\d+)\/(\d+)$/.exec(c.part || '');
    if (p && p[1] === p[2] && +p[2] > 1 && c.v > 0 && !c.personId && c.cat !== 'Por Fora') l.push({ nome: c.desc || c.cat, ult: f.due.slice(0, 7), dia: f.due, v: c.v });
  }));
  db.debts.filter(d => d.start).forEach(d => { const r = tabelaDivida(d), u = r[r.length - 1]; if (u && r.length > 1) l.push({ nome: d.name, ult: u.date.slice(0, 7), dia: u.date, v: r[r.length - 2].parcela }); });
  return l.sort((a, b) => a.dia.localeCompare(b.dia));
}
/* junta por mês; livre = primeiro mês sem a parcela */
function alivios(db, desde) {
  const m = new Map();
  fimParcelas(db).filter(x => x.ult >= desde).forEach(x => { const a = m.get(x.ult) || { ult: x.ult, livre: addM(x.ult, 1), dia: x.dia, v: 0, nomes: [] }; a.v += x.v; a.nomes.push(x.nome); if (x.dia > a.dia) a.dia = x.dia; m.set(x.ult, a); });
  return [...m.values()].sort((a, b) => a.ult.localeCompare(b.ult));
}
if (typeof module !== 'undefined') module.exports = { taxaInvest, irMeses, depositos, projetar, tempoMeta, avulsos13, somasAumento, fimParcelas, alivios };

/* ---------- taxas de hoje ---------- */
const indicadores = () => { const cdi = mercado.cdi?.v || REND.cdi; return { cdi, selic: mercado.selic?.v || cdi + .1, ipca: mercado.ipca12?.v ?? anoIndice('ipca').v, tr: anoIndice('tr').v }; };
/* só títulos simples de entender: sem juros semestrais, Renda+ e Educa+ */
function opcoesInvest() {
  const limite = addM(today().slice(0, 7), 6), tit = ((mercado.tesouro || {}).titulos || []).filter(t => /^Tesouro (Selic|Prefixado|IPCA\+)$/.test(t.nome) && t.venc.slice(0, 7) > limite).map(t => {
    const tipo = t.nome.includes('Selic') ? 'selic' : t.nome.includes('IPCA') ? 'ipca' : 'pre';
    return { id: t.nome + '|' + t.venc, nome: `${t.nome} ${t.venc.slice(0, 4)}`, tipo, taxa: t.taxa, venc: t.venc, custodia: tipo === 'selic' ? 'selic' : 'todo', diz: tipo === 'selic' ? `Selic + ${pctBr(t.taxa)}` : tipo === 'ipca' ? `IPCA + ${pctBr(t.taxa)}` : `${pctBr(t.taxa)} ao ano` };
  });
  return [{ id: 'cdb', nome: 'CDB de 100% do CDI', tipo: 'cdb', taxa: 100, diz: '100% do CDI' }, ...tit, { id: 'poup', nome: 'Poupança', tipo: 'poup', isento: true, diz: 'regra da poupança' }, { id: 'manual', nome: 'Outra taxa', tipo: 'manual', diz: 'taxa que você digitar' }];
}
/* um de cada tipo para comparar: o título que vence mais perto do prazo, sem vencer antes, se houver */
function opcoesComparar(ate) {
  const l = opcoesInvest(), perto = tipo => { const t = l.filter(x => x.tipo === tipo).sort((a, b) => a.venc.localeCompare(b.venc)); return t.find(x => x.venc.slice(0, 7) >= ate) || t[t.length - 1]; };
  return [l[0], perto('selic'), perto('pre'), perto('ipca'), l.find(x => x.id === 'poup')].filter(Boolean);
}

/* ---------- tela ---------- */
const invVazio = () => ({ mensal: '', inicial: '', reajTipo: '', reaj: '', modo: 'tempo', anos: '5', meta: '', onde: 'cdb', taxa: '', decimo: '', v13: '', parc: false, aum: false, aumPct: '5', ver: false, de: '' });
let inv = invVazio();
document.addEventListener('input', e => { const k = e.target.dataset.inv; if (k) mudaInv(k, e.target.value); });
document.addEventListener('change', e => { const k = e.target.dataset.inv; if (!k) return; if (e.target.tagName === 'SELECT') { mudaInv(k, e.target.value); render(); } else if (NO_RESULTADO.includes(k)) renderDepois(); });
const NO_RESULTADO = ['v13', 'aumPct']; // estes campos ficam dentro do resultado: ele só é refeito ao sair do campo
function mudaInv(k, v) {
  if (inv[k] === v) return;
  inv[k] = v; if (k === 'mensal') inv.de = '';
  if (NO_RESULTADO.includes(k)) return;
  if (inv.ver) { inv.ver = false; const r = $('#invres'); if (r) r.innerHTML = '<p class="small">Você mudou um valor. Toque em Simular de novo.</p>'; }
}
function abrirInvestir(x = {}) { inv = { ...invVazio(), ...x }; go('investir'); if (inv.ver) $('#invres')?.scrollIntoView({ block: 'start' }); }
const cInv = v => v ? cents(v) : 0;
const valor13 = () => inv.v13 ? cInv(inv.v13) : rendaMensal(db);
const parcelasFuturas = () => { const cur = today().slice(0, 7); return alivios(db, cur).map(a => ({ desde: a.livre, v: a.v })); };
/* atalhos: { decimo, parc, aum } */
function planoInvest(at = inv, op = opcaoInvest()) {
  const m = indicadores(), ini = addM(today().slice(0, 7), 1);
  return { ini, inicial: cInv(inv.inicial), mensal: cInv(inv.mensal), reajTipo: inv.reajTipo, reaj: inv.reajTipo === 'valor' ? cInv(inv.reaj) : lerPct(inv.reaj) || 0, taxa: taxaInvest(op, m), isento: !!op.isento, custodia: op.custodia || '', ipca: m.ipca,
    avulsos: avulsos13(valor13(), at.decimo), somas: [...(at.parc ? parcelasFuturas() : []), ...(at.aum ? somasAumento(rendaMensal(db), lerPct(inv.aumPct) || 0, ini) : [])] };
}
function opcaoInvest() { const l = opcoesInvest(), o = l.find(x => x.id === inv.onde) || l[0]; return o.id === 'manual' ? { ...o, taxa: lerPct(inv.taxa) || 0 } : o; }
const mesesInv = () => Math.round((lerPct(inv.anos) || 0) * 12);
const tempoTxt = n => { const a = Math.floor(n / 12), m = n % 12; return [a ? plural(a, 'ano', 'anos') : '', m ? plural(m, 'mês', 'meses') : ''].filter(Boolean).join(' e ') || 'agora'; };
const campoInv = (k, label, extra = '') => `<label for="i_${k}">${label}</label><input id="i_${k}" data-inv="${k}" value="${esc(inv[k])}" autocomplete="off" ${extra}>`;
const dinheiroInv = 'inputmode="decimal" placeholder="0,00"';
function vInvestir() {
  const renda = rendaMensal(db), ops = opcoesInvest(), sug = [5000, 10000, 20000, 50000].map(v => [v, brlRaw(v).replace(',00', '')]), m = indicadores();
  if (renda) sug.push([Math.round(renda / 1000) * 100, '10% da renda']);
  if (!ops.some(o => o.id === inv.onde)) inv.onde = 'cdb';
  const op = opcaoInvest();
  return '<h1>Investir</h1>'
    + `<div class="hero"><label for="i_mensal" style="margin-top:0">Quanto quer guardar por mês (R$)</label><input id="i_mensal" data-inv="mensal" ${dinheiroInv} value="${esc(inv.mensal)}" autocomplete="off">${inv.de ? `<div class="soft" style="margin-top:8px">${esc(inv.de)}</div>` : ''}</div>`
    + `<div class="chips">${sug.map(([v, t]) => btn(t, () => { inv.mensal = money(v); inv.de = ''; render(); }, cInv(inv.mensal) === v ? 'on' : '')).join('')}</div>`
    + '<label>O que você quer descobrir?</label>' + chips([['tempo', 'Quanto vou ter'], ['meta', 'Quando chego a um valor']], inv.modo, v => { inv.modo = v; if (v === 'meta' && !cInv(inv.meta)) inv.ver = false; })
    + (inv.modo === 'tempo' ? '<label>Por quanto tempo</label>' + chips([['1', '1 ano'], ['2', '2 anos'], ['5', '5 anos'], ['10', '10 anos'], ['20', '20 anos']], inv.anos, v => inv.anos = v)
      : campoInv('meta', 'Valor que quer alcançar (R$)', dinheiroInv) + (db.goals.length ? `<div class="chips" style="margin-top:8px">${db.goals.map(g => btn(esc(g.name), () => { inv.meta = money(g.target); inv.inicial = g.saved ? money(g.saved) : ''; render(); })).join('')}</div>` : ''))
    + `<label for="i_onde">Onde simular</label><select id="i_onde" data-inv="onde">${ops.map(o => `<option value="${esc(o.id)}" ${o.id === inv.onde ? 'selected' : ''}>${esc(o.nome)}${o.venc || o.id === 'manual' ? ' · ' + esc(o.diz) : ''}</option>`).join('')}</select>`
    + (inv.onde === 'manual' ? campoInv('taxa', 'Rendimento em % ao ano', 'inputmode="text" placeholder="Ex.: 10"') : `<p class="small">${mercado.cdi ? 'Pela taxa de hoje' : `Pela última taxa conhecida (${br(REND.cdiEm)})`}, rende perto de <b>${pctBr(taxaInvest(op, m))}</b> ao ano antes do imposto. O IPCA está em <b>${pctBr(m.ipca)}</b>.</p>`)
    + `<details class="box passos" ${inv.reajTipo || inv.inicial ? 'open' : ''}><summary><b>Já tenho um valor ou vou aumentar todo ano</b></summary>${campoInv('inicial', /metade do 13º/.test(inv.de || '') ? 'Valor para começar (aqui, metade do 13º deste ano)' : 'Quanto já tem guardado (R$)', dinheiroInv)}<label>Aumentar o valor mensal todo ano?</label>${chips([['', 'Não'], ['pct', 'Em %'], ['valor', 'Em R$']], inv.reajTipo, v => { inv.reajTipo = v; inv.reaj = v === 'pct' ? String(+m.ipca.toFixed(2)).replace('.', ',') : ''; inv.ver = false; })}${inv.reajTipo === 'pct' ? campoInv('reaj', 'Aumento por ano, em % (começa com o IPCA de hoje)') : inv.reajTipo === 'valor' ? campoInv('reaj', 'Quanto a mais por mês, a cada ano (R$)', dinheiroInv) : ''}</details>`
    + btn('Simular', () => {
      const r = lerPct(inv.reaj);
      if (!need(cInv(inv.mensal) > 0 || cInv(inv.inicial) > 0, 'Digite quanto quer guardar por mês.') || !need(inv.modo === 'tempo' || cInv(inv.meta) > 0, 'Digite o valor que quer alcançar.')) return;
      if (!need(inv.onde !== 'manual' || (lerPct(inv.taxa) > 0 && lerPct(inv.taxa) <= 100), 'Digite o rendimento: até 100% ao ano.') || !need(inv.reajTipo !== 'pct' || (r >= 0 && r <= 100), 'O aumento por ano vai de 0 a 100%.')) return;
      inv.ver = true; render(); $('#invres').scrollIntoView({ block: 'start' });
    }, 'pri') + `<div id="invres">${inv.ver ? resultadoInv() : ''}</div>` + boxSobra(true) + boxTaxas();
}
function resultadoInv() {
  const plano = planoInvest(), op = opcaoInvest(), meta = cInv(inv.meta), porMeta = inv.modo === 'meta';
  const t = porMeta ? tempoMeta(plano, meta) : null, n = porMeta ? (t ? t.meses : 0) : mesesInv();
  let h = '';
  if (porMeta && !t) h += '<div class="veredito aviso" role="status"><b>Passa de 50 anos</b><span>Com esse valor por mês, a meta fica longe demais. Aumente o valor ou use um atalho abaixo.</span></div>';
  else if (!n) h += '<div class="veredito bom" role="status"><b>Você já tem esse valor</b><span>O que está guardado já alcança a meta.</span></div>';
  else {
    const rows = projetar(plano, n), f = rows[n - 1], ganho = f.liquido - f.aportado;
    h += `<div class="veredito bom" role="status"><b>${porMeta ? 'Você chega lá em ' + tempoTxt(n) : 'Em ' + tempoTxt(n) + ', cerca de ' + brl(f.liquido)}</b><span>${porMeta ? `Em ${mesCurto(f.m)}, com cerca de ${brl(f.liquido)}.` : `Em ${mesCurto(f.m)}, já sem o imposto.`}</span></div>`;
    h += box(row('Você guarda', brl(f.aportado)) + row('Rendimento, já sem imposto', `<b class="${ganho < 0 ? 'neg' : 'pos'}">${brl(ganho)}</b>`) + row('<b>Total</b>', `<b class="big-lim">${brl(f.liquido)}</b>`) + row('Em dinheiro de hoje<br><span class="small">descontando a inflação</span>', brl(f.real))
      + (f.imposto || f.custo ? row('Imposto e custódia estimados', brl(f.imposto + f.custo)) : ''));
    const pontos = [...new Set([1, .2, .4, .6, .8].map(p => Math.max(1, Math.round(n * p))))].sort((a, b) => a - b);
    if (!db.prefs.hide && pontos.length > 2) h += box(head('Como cresce') + lineChart(pontos.map(p => ({ l: n >= 60 ? rows[p - 1].m.slice(0, 4) : mesCurto(rows[p - 1].m).slice(0, 4) + rows[p - 1].m.slice(2, 4), v: rows[p - 1].liquido }))));
    const passo = n > 24 ? 12 : n > 12 ? 3 : 1, tab = rows.filter((r, i) => (i + 1) % passo === 0 || i === n - 1);
    h += `<details class="box passos"><summary><b>Ver ${passo === 12 ? 'ano a ano' : passo === 1 ? 'mês a mês' : 'de 3 em 3 meses'}</b></summary><div class="scroll"><table><tr><th>Mês</th><th>Guardou</th><th>Total</th><th>Hoje valeria</th></tr>${tab.map(r => `<tr><td>${mesCurto(r.m)}</td><td>${val(r.aportado)}</td><td>${val(r.liquido)}</td><td>${val(r.real)}</td></tr>`).join('')}</table></div></details>`;
    if (op.venc && f.m > op.venc.slice(0, 7)) h += `<p class="small">Este título vence em ${br(op.venc)}. Para continuar até ${mesCurto(f.m)}, seria preciso aplicar de novo, na taxa daquele dia.</p>`;
  }
  h += boxAtalhos(porMeta, meta, n) + box13(porMeta, meta, n);
  if (n) h += boxComparar(n);
  return h + '<p class="small">É uma simulação com as taxas de hoje, que mudam. Não é promessa de ganho nem recomendação de investimento. Títulos vendidos antes do vencimento podem render menos. Tenha primeiro a reserva de emergência e quite as dívidas de juros altos.</p>';
}
/* cada atalho sozinho, do mais rápido para o mais lento */
function boxAtalhos(porMeta, meta, n) {
  const nada = { decimo: '', parc: false, aum: false }, renda = rendaMensal(db), fim = parcelasFuturas(), v13 = valor13(), op = opcaoInvest(), base = planoInvest(nada, op);
  const medir = p => porMeta ? (tempoMeta(p, meta) || { meses: Infinity }).meses : projetar(p, n)[n - 1].liquido, b = medir(base);
  const l = [];
  if (v13) l.push({ t: 'Investir metade do 13º', x: `${brl(Math.round(v13 / 2))} em novembro, todo ano`, on: inv.decimo === 'metade', at: { decimo: 'metade' } }, { t: 'Investir o 13º inteiro', x: `${brl(v13)} por ano`, on: inv.decimo === 'todo', at: { decimo: 'todo' } });
  if (fim.length) l.push({ t: 'Guardar as parcelas que acabam', x: `${brl(fim.reduce((s, f) => s + f.v, 0))} por mês, aos poucos, até ${mesCurto(fim[fim.length - 1].desde)}`, on: inv.parc, at: { parc: true } });
  if (renda) l.push({ t: 'Guardar metade de cada aumento', x: `renda subindo ${pctBr(lerPct(inv.aumPct) || 0)} ao ano`, on: inv.aum, at: { aum: true } });
  if (!l.length) return box(head('Atalhos') + '<p class="small">Cadastre o seu salário em Fixas para ver o efeito do 13º e de um aumento.</p>' + btn('Cadastrar minha renda', () => editFixed(null, true), 'add'));
  const mais = Math.max(1000, Math.round(cInv(inv.mensal) / 1000) * 100); // 10% do valor, arredondado para reais
  l.forEach(a => a.r = medir(planoInvest({ ...nada, ...a.at }, op)));
  l.push({ t: `Guardar ${brl(mais)} a mais por mês`, x: 'a partir de agora', soma: mais, r: medir({ ...base, mensal: base.mensal + mais }) });
  l.sort((a, c) => porMeta ? a.r - c.r : c.r - a.r);
  const efeito = r => porMeta ? (r === Infinity ? 'passa de 50 anos' : b === Infinity ? 'chega em ' + tempoTxt(r) : b - r > 0 ? tempoTxt(b - r) + ' antes' : 'mesmo mês') : '+ ' + brl(Math.max(0, r - b));
  const todos = medir(planoInvest({ decimo: v13 ? 'todo' : '', parc: true, aum: true }, op));
  const liga = a => () => { if (a.soma) { inv.mensal = money(cInv(inv.mensal) + a.soma); inv.de = ''; } else if (a.at.decimo) inv.decimo = a.on ? '' : a.at.decimo; else { const k = Object.keys(a.at)[0]; inv[k] = !inv[k]; } render(); };
  return box(head(porMeta ? 'Atalhos para chegar antes' : 'Atalhos para ter mais') + `<p class="small">Do ${porMeta ? 'mais rápido para o mais lento' : 'maior efeito para o menor'}. Toque para somar à simulação.</p>`
    + l.map((a, i) => btn(`<span><b>${a.on ? '✓ ' : ''}${a.t}</b><small>${a.x}</small></span><b class="pos">${efeito(a.r)}</b>`, liga(a), 'atalho' + (a.on ? ' on' : '')).replace('<button ', `<button aria-pressed="${!!a.on}" `)).join('')
    + row('<b>Tudo junto</b><br><span class="small">13º inteiro, parcelas e aumentos</span>', `<b class="pos">${efeito(todos)}</b>`)
    + (renda ? `<div class="two"><div>${campoInv('aumPct', 'Aumento de renda por ano (%)')}</div></div>` : ''));
}
function box13(porMeta, meta, n) {
  const v = valor13(), op = opcaoInvest(), m = indicadores(), ini = addM(today().slice(0, 7), 1);
  const rende = x => { const r = projetar({ ini, inicial: x, mensal: 0, taxa: taxaInvest(op, m), isento: !!op.isento, custodia: op.custodia || '', ipca: m.ipca }, 12)[11]; return r.liquido - x; };
  const anual = x => { const p = projetar({ ini, inicial: 0, mensal: 0, avulsos: avulsos13(v, x), taxa: taxaInvest(op, m), isento: !!op.isento, custodia: op.custodia || '', ipca: m.ipca }, 60); return p[59].liquido; };
  return box(head('E o seu 13º?') + campoInv('v13', 'Valor do 13º que cai na conta (R$)', `inputmode="decimal" placeholder="${v ? money(v) : '0,00'}"`)
    + '<p class="small">Vazio, o app usa a sua renda de um mês. A primeira metade sai até 30 de novembro, sem descontos. A segunda, até 20 de dezembro, com INSS e imposto.</p>'
    + (v ? row(`Metade: ${brl(Math.round(v / 2))}<br><span class="small">parada 1 ano rende</span>`, `<b class="pos">+ ${brl(rende(Math.round(v / 2)))}</b>`) + row('Metade todo ano, por 5 anos', `<b>${brl(anual('metade'))}</b>`) + row('Inteiro todo ano, por 5 anos', `<b>${brl(anual('todo'))}</b>`)
      + '<label>Somar à simulação</label>' + chips([['', 'Não'], ['metade', 'Metade'], ['todo', 'Inteiro']], inv.decimo, x => inv.decimo = x) : '<p class="small">Digite o valor ou cadastre a sua renda em Fixas.</p>'));
}
function boxComparar(n) {
  const ate = addM(today().slice(0, 7), n + 1), l = opcoesComparar(ate).map(o => ({ o, f: projetar(planoInvest(inv, o), n)[n - 1] })).sort((a, b) => b.f.liquido - a.f.liquido);
  return box(head('O mesmo dinheiro em cada lugar') + `<p class="small">Em ${tempoTxt(n)}, já sem imposto e custódia.</p>` + l.map(({ o, f }) => row(`${esc(o.nome)}<br><span class="small">${esc(o.diz)}${o.venc && o.venc.slice(0, 7) < f.m ? `<br>vence em ${o.venc.slice(0, 4)}; depois, a taxa pode ser outra` : ''}</span>`, `<b>${brl(f.liquido)}</b><br><span class="small">rende ${brl(f.liquido - f.aportado)}</span>`)).join('')
    + '<p class="small">A ordem só vale se as taxas de hoje continuarem iguais. Compare também o risco, o prazo e quando você pode precisar do dinheiro.</p>');
}
function boxTaxas() {
  const m = indicadores(), l = opcoesInvest().filter(o => o.venc), t = mercado.tesouro;
  return box(head(mercado.cdi ? 'IPCA e títulos de hoje' : 'Últimas taxas conhecidas', link('Mercado', () => go('mercado'))) + row('IPCA em 12 meses', `<b>${pctBr(m.ipca)}</b>`) + row('Selic', `<b>${pctBr(m.selic)}</b>`) + row('CDI', `<b>${pctBr(m.cdi)}</b>`)
    + (l.length ? `<details class="passos"><summary>Ver ${l.length} títulos do Tesouro</summary>${l.map(o => btn(`<span><b>${esc(o.nome)}</b><small>vence ${br(o.venc)}</small></span><b>${esc(o.diz)}</b>`, () => { inv.onde = o.id; render(); toast('Título escolhido na simulação'); }, 'atalho')).join('')}<p class="small">Taxas de ${br(t.data)}. Toque em um para usar na simulação.</p></details>` : '<p class="small">Os títulos aparecem quando houver internet.</p>'));
}

/* ---------- avisos ligados às parcelas ---------- */
const invPadrao = v => { const m = indicadores(), op = opcoesInvest()[0]; return projetar({ ini: addM(today().slice(0, 7), 1), inicial: 0, mensal: v, taxa: taxaInvest(op, m), ipca: m.ipca }, 12)[11]; };
const simularSobra = a => abrirInvestir({ mensal: money(a.v), anos: '1', ver: true, de: `É o que você deixa de pagar: ${a.nomes.join(', ')}` });
const listaNomes = l => l.length > 2 ? `${l.slice(0, 2).map(esc).join(', ')} e mais ${l.length - 2}` : l.map(esc).join(' e ');
/* em que mês o orçamento alivia e o que esse valor vira em 1 ano */
function boxSobra(curto) {
  const l = alivios(db, today().slice(0, 7)).filter(a => a.dia > today()); if (!l.length) return '';
  const maior = l.reduce((a, b) => b.v > a.v ? b : a), r = invPadrao(maior.v), outros = l.filter(a => a !== maior);
  return `<div class="box sobra">${head('Quando vai sobrar mais')}<p class="lead">Em <b>${mesCurto(maior.livre)}</b> você deixa de pagar <b>${brl(maior.v)}</b> por mês.</p><p class="small">Termina: ${listaNomes(maior.nomes)}.</p><p>Se investir esse valor todo mês, em 1 ano teria cerca de <b class="pos">${brl(r.liquido)}</b>, sendo ${brl(r.liquido - r.aportado)} de rendimento.</p>${btn('Simular com esse valor', () => simularSobra(maior), 'add')}`
    + (outros.length && !curto ? `<details class="passos" open><summary>Outros meses em que sobra</summary>${outros.map(a => btn(`<span><b>${mesCurto(a.livre)}: ${brl(a.v)} por mês</b><small>termina ${listaNomes(a.nomes)}</small></span><b class="pos">1 ano: ${brl(invPadrao(a.v).liquido)}</b>`, () => simularSobra(a), 'atalho')).join('')}</details>` : '') + '</div>';
}
/* cartão do Início: parcela grande que acabou, época do 13º, próxima folga ou um primeiro passo */
const NAO_E = '<p class="small">É uma simulação, não uma recomendação.</p>';
function boxGuardar() {
  const hoje = today(), cur = hoje.slice(0, 7), renda = rendaMensal(db), grande = Math.max(10000, renda * .03), fim = alivios(db, addM(cur, -1));
  const acabou = fim.filter(a => a.dia <= hoje && a.v >= grande).pop();
  if (acabou) { const r = invPadrao(acabou.v); return `<div class="box sobra">${head('Uma parcela acabou')}<p class="lead">Você parou de pagar <b>${brl(acabou.v)}</b> por mês.</p><p class="small">Terminou: ${listaNomes(acabou.nomes)}.</p><p>Guarde antes de gastar com outra coisa: investindo esse valor, em 1 ano teria cerca de <b class="pos">${brl(r.liquido)}</b>.</p>${NAO_E}${btn('Simular 1 ano', () => simularSobra(acabou), 'add')}</div>`; }
  if (renda && +cur.slice(5) >= 10) return `<div class="box sobra">${head('Recebe 13º? E se guardar metade?')}<p>Veja quanto <b>${brl(Math.round(renda / 2))}</b> por ano podem virar, sem mexer no seu dia a dia.</p>${btn('Simular o 13º', () => abrirInvestir({ inicial: money(Math.round(renda / 2)), decimo: 'metade', ver: true, de: 'Só com metade do 13º, todo ano' }), 'add')}</div>`;
  const prox = fim.filter(a => a.dia > hoje && a.v >= grande)[0];
  if (prox) { const r = invPadrao(prox.v); return `<div class="box sobra">${head('Vai sobrar dinheiro')}<p class="lead">Em <b>${mesCurto(prox.livre)}</b> você deixa de pagar <b>${brl(prox.v)}</b> por mês.</p><p>Investindo esse valor por 1 ano, teria cerca de <b class="pos">${brl(r.liquido)}</b>.</p>${NAO_E}${btn('Simular', () => simularSobra(prox), 'add')}</div>`; }
  const v = renda ? Math.max(5000, Math.round(renda / 2000) * 100) : 10000, r = invPadrao(v);
  return `<div class="box sobra">${head('Comece pequeno')}<p>Guardando <b>${brl(v)}</b> por mês, em 1 ano você teria cerca de <b class="pos">${brl(r.liquido)}</b>.</p>${NAO_E}${btn('Simular', () => abrirInvestir({ mensal: money(v), anos: '1', ver: true }), 'add')}</div>`;
}
