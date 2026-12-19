(() => {
  const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const key = 'planoTranquilidadeCustoEssencial';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const expenseCategories = [
    { name: 'Moradia e contas da casa', items: ['Aluguel ou prestação', 'Condomínio', 'Água', 'Luz', 'Gás', 'Internet e telefone', 'IPTU, manutenção ou outros'] },
    { name: 'Alimentação', items: ['Mercado e feira', 'Padaria', 'Lanches e restaurante', 'Outras despesas de alimentação'] },
    { name: 'Transporte', items: ['Passagens e transporte público', 'Combustível', 'Aplicativos de transporte', 'Manutenção, seguro ou parcela do veículo'] },
    { name: 'Saúde', items: ['Plano de saúde', 'Medicamentos', 'Consultas, exames ou terapias', 'Outros cuidados essenciais'] },
    { name: 'Filhos', items: ['Escola ou creche', 'Material, uniforme e atividades', 'Pensão', 'Outras despesas dos filhos'] },
    { name: 'Educação', items: ['Faculdade ou pós-graduação', 'Cursos e capacitações', 'Livros e materiais didáticos', 'Outras despesas com educação'] },
    { name: 'Parcelas obrigatórias', items: ['Empréstimos ou financiamentos', 'Cartão de crédito parcelado', 'Acordos e negociações', 'Outras parcelas obrigatórias'] },
    { name: 'Outros essenciais', items: ['Higiene e cuidados pessoais', 'Seguros', 'Roupas ou itens indispensáveis', 'Outras despesas necessárias'] }
  ];

  const parseMoney = (value) => {
    const clean = String(value || '').replace(/[^0-9,.-]/g, '').replace(/\./g, '').replace(',', '.');
    return Math.max(0, Number(clean) || 0);
  };
  const formatMoneyInput = (input) => { const n = parseMoney(input.value); input.value = n ? money.format(n) : ''; };
  const totalFor = (group) => $$(`[data-group="${group}"]`).reduce((sum, input) => sum + parseMoney(input.value), 0);
  const categorySummaries = () => expenseCategories.map((category, index) => ({
    name: category.name,
    total: $$(`[data-category="${index}"]`).reduce((sum, input) => sum + parseMoney(input.value), 0)
  }));
  const essentialTotal = () => categorySummaries().reduce((sum, category) => sum + category.total, 0);
  const monthsTo = (target, starting, monthly) => {
    if (target <= starting) return 0;
    return monthly > 0 ? Math.ceil((target - starting) / monthly) : null;
  };
  const textMonths = (months) => months === 0 ? 'você já alcançou' : months === 1 ? '1 mês' : `${months} meses`;

  function setUpMoneyInputs() { $$('input[inputmode="decimal"]').forEach((input) => {
    input.addEventListener('blur', () => formatMoneyInput(input));
    input.addEventListener('focus', () => { if (input.value) input.value = parseMoney(input.value).toFixed(2).replace('.', ','); });
  }); }
  $('#expense-categories').innerHTML = expenseCategories.map((category, categoryIndex) => `
    <section class="expense-category">
      <div class="expense-category-head"><h3>${category.name}</h3><span class="category-total" id="category-total-${categoryIndex}">Total: R$ 0,00</span></div>
      <div class="field-grid">${category.items.map((item) => `<label>${item}<input data-group="essential" data-category="${categoryIndex}" inputmode="decimal" placeholder="R$ 0,00" /></label>`).join('')}</div>
    </section>`).join('');
  setUpMoneyInputs();

  function updateCategoryTotals() {
    categorySummaries().forEach((category, index) => { $(`#category-total-${index}`).textContent = `Total: ${money.format(category.total)}`; });
  }
  $('#expense-categories').addEventListener('input', updateCategoryTotals);

  function renderFinanceWheel(categories) {
    const values = expenseCategories.map((category) => categories.find((item) => item.name === category.name)?.total || 0);
    const max = Math.max(...values, 1); const count = values.length; const cx = 140; const cy = 135; const radius = 82;
    const point = (index, scale) => { const angle = -Math.PI / 2 + (Math.PI * 2 * index / count); return [cx + Math.cos(angle) * radius * scale, cy + Math.sin(angle) * radius * scale]; };
    const polygon = (scale) => values.map((_, index) => point(index, scale).join(',')).join(' ');
    const shape = values.map((value, index) => point(index, value / max).join(',')).join(' ');
    const axes = values.map((_, index) => { const [x, y] = point(index, 1); return `<line class="wheel-axis" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" />`; }).join('');
    const labels = expenseCategories.map((category, index) => { const [x, y] = point(index, 1.22); const words = category.name.replace(' e ', ' ').split(' '); return `<text class="wheel-label" x="${x}" y="${y - 3}"><tspan x="${x}" dy="0">${words.slice(0, 2).join(' ')}</tspan><tspan x="${x}" dy="8">${words.slice(2).join(' ')}</tspan></text>`; }).join('');
    $('#finance-wheel').innerHTML = `<svg viewBox="0 0 280 270" role="img" aria-label="Roda financeira"><polygon class="wheel-grid" points="${polygon(1)}" /><polygon class="wheel-grid" points="${polygon(.66)}" /><polygon class="wheel-grid" points="${polygon(.33)}" />${axes}<polygon class="wheel-shape" points="${shape}" />${labels}</svg>`;
  }

  function route() {
    const showingRoute = location.hash === '#rota';
    $('#mapa').classList.toggle('hidden', showingRoute);
    $('#rota').classList.toggle('hidden', !showingRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.addEventListener('hashchange', route);
  route();

  $('#budget-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const income = totalFor('income');
    const essential = essentialTotal();
    const margin = income - essential;
    sessionStorage.setItem(key, String(essential));
    $('#essential-total').textContent = money.format(essential);
    const balanceLabel = margin >= 0 ? 'Saldo estimado' : 'Diferença a ajustar';
    const balanceClass = margin >= 0 ? 'balance-positive' : 'balance-negative';
    $('#monthly-summary').innerHTML = `
      <div class="summary-item"><span>Receita mensal</span><b>${money.format(income)}</b></div>
      <div class="summary-item"><span>Custo essencial</span><b>${money.format(essential)}</b></div>
      <div class="summary-item ${balanceClass}"><span>${balanceLabel}</span><b>${margin < 0 ? '-' : ''}${money.format(Math.abs(margin))}</b></div>`;
    const categories = categorySummaries().filter((category) => category.total > 0).sort((a, b) => b.total - a.total);
    const largest = categories[0]?.total || 1;
    $('#expense-chart').innerHTML = categories.length ? categories.map((category) => `<div class="chart-row"><span>${category.name}</span><div class="chart-track"><div class="chart-bar" style="width:${(category.total / largest) * 100}%"></div></div><span class="chart-value">${money.format(category.total)}</span></div>`).join('') : '<p class="helper">Adicione pelo menos um gasto para visualizar a distribuição por categoria.</p>';
    renderFinanceWheel(categories);
    $('#budget-result').classList.remove('hidden');
    $('#budget-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('#continue-route').addEventListener('click', () => {
    $('#life-cost').value = money.format(Number(sessionStorage.getItem(key)) || 0);
    location.hash = '#rota';
  });
  $('#back-map').addEventListener('click', () => { location.hash = '#mapa'; });

  $$('input[name="goal"]').forEach((radio) => radio.addEventListener('change', () => {
    $('#custom-goal-wrap').classList.toggle('hidden', document.querySelector('input[name="goal"]:checked').value !== 'custom');
  }));

  let reserveData = null;
  $('#reserve-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const cost = parseMoney($('#life-cost').value);
    const initial = parseMoney($('#current-reserve').value);
    const monthly = parseMoney($('#monthly-contribution').value);
    const selectedGoal = document.querySelector('input[name="goal"]:checked').value;
    const goal = selectedGoal === 'custom' ? parseMoney($('#custom-goal').value) : Number(selectedGoal);
    const twelve = initial + monthly * 12;
    reserveData = { cost, initial, monthly, goal, start: $('#start-date').value, twelve };
    $('#twelve-total').textContent = money.format(twelve);
    const goalMonths = monthsTo(goal, initial, monthly);
    $('#goal-text').textContent = goalMonths === null ? 'Defina um aporte mensal para visualizar o prazo da sua primeira meta.' : `Para chegar à sua primeira meta de ${money.format(goal)}, você precisa de ${textMonths(goalMonths)}.`;
    const milestones = [{ label: 'Primeira meta', target: goal }, { label: '1 mês essencial', target: cost }, { label: '3 meses essenciais', target: cost * 3 }];
    $('#milestones').innerHTML = milestones.map(({ label, target }) => {
      const m = monthsTo(target, initial, monthly);
      const timing = m === null ? 'defina um aporte' : m === 0 ? 'meta alcançada' : `em ${textMonths(m)}`;
      return `<div class="milestone">${label}<b>${money.format(target)}</b><span>${timing}</span></div>`;
    }).join('');
    $('#projection-body').innerHTML = Array.from({ length: 12 }, (_, index) => `<tr><td>${index + 1}</td><td>${money.format(monthly)}</td><td>${money.format(initial + monthly * (index + 1))}</td></tr>`).join('');
    $('#reserve-result').classList.remove('hidden');
    $('#reserve-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // PDF simples, gerado localmente no aparelho e sem bibliotecas externas.
  function latin1(value) {
    // As fontes básicas de PDF não tratam todos os acentos de modo igual nos leitores.
    // A interface mantém os acentos; o arquivo usa texto ASCII para abrir corretamente em qualquer aparelho.
    const safeValue = String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const map = { 'º':111,'ª':97,'–':45,'—':45,'“':34,'”':34,'‘':39,'’':39,'\u00a0':32,'\u202f':32 };
    return Array.from(safeValue, char => String.fromCharCode(map[char] || char.charCodeAt(0) || 32)).join('');
  }
  function pdfEscape(value) { return latin1(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'); }
  function text(content, x, y, size, value, bold = false, color = '0.176 0.176 0.184') {
    content.push(`${color} rg BT /${bold ? 'F2' : 'F1'} ${size} Tf ${x} ${y} Td (${pdfEscape(value)}) Tj ET`);
  }
  function rect(content, x, y, width, height, color) { content.push(`${color} rg ${x} ${y} ${width} ${height} re f`); }
  function polygon(content, points, fill, stroke = null) {
    const path = `${points[0][0]} ${points[0][1]} m ` + points.slice(1).map(([x, y]) => `${x} ${y} l`).join(' ') + ' h';
    if (stroke) content.push(`${fill} rg ${stroke} RG ${path} B`); else content.push(`${fill} rg ${path} f`);
  }
  function pdfRadar(content, categories, cx, cy, radius) {
    const names = ['Casa', 'Alimentacao', 'Transporte', 'Saude', 'Filhos', 'Educacao', 'Parcelas', 'Outros'];
    const count = categories.length; const maximum = Math.max(...categories.map((category) => category.total), 1);
    const point = (index, scale) => { const angle = -Math.PI / 2 + Math.PI * 2 * index / count; return [Number((cx + Math.cos(angle) * radius * scale).toFixed(1)), Number((cy + Math.sin(angle) * radius * scale).toFixed(1))]; };
    [1, .66, .33].forEach((scale) => polygon(content, categories.map((_, index) => point(index, scale)), '1 1 1', '0.741 0.765 0.78'));
    categories.forEach((_, index) => { const [x, y] = point(index, 1); content.push(`0.741 0.765 0.78 RG ${cx} ${cy} m ${x} ${y} l S`); });
    polygon(content, categories.map((category, index) => point(index, category.total / maximum)), '0.949 0.84 0.87', '0.831 0.043 0.227');
    names.forEach((name, index) => { const [x, y] = point(index, 1.2); text(content, x - 18, y - 3, 7, name, true); });
  }
  function header(content, title, subtitle) {
    rect(content, 0, 742, 595, 100, '0.067 0.122 0.141');
    text(content, 42, 795, 17, 'PLANEJAMENTO FINANCEIRO NA PRATICA', true, '1 1 1');
    text(content, 42, 764, 22, title, true, '0.831 0.043 0.227');
    text(content, 42, 720, 10, subtitle, false, '0.176 0.176 0.184');
  }
  function downloadPdf(filename, content) {
    content.push('0.831 0.043 0.227 rg', '42 40 510 2 re f');
    text(content, 42, 25, 8, 'Valores estimados. Planejamento e consistencia constroem tranquilidade.');
    const stream = content.join('\n');
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>',
      `<< /Length ${latin1(stream).length} >>\nstream\n${stream}\nendstream`,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'
    ];
    let output = '%PDF-1.4\n'; const offsets = [0];
    objects.forEach((obj, i) => { offsets.push(latin1(output).length); output += `${i + 1} 0 obj\n${obj}\nendobj\n`; });
    const start = latin1(output).length;
    output += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` + offsets.slice(1).map(n => `${String(n).padStart(10, '0')} 00000 n \n`).join('') + `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`;
    const bytes = new Uint8Array(Array.from(latin1(output), char => char.charCodeAt(0)));
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $('#download-budget').addEventListener('click', () => {
    const income = totalFor('income'); const essential = essentialTotal(); const margin = income - essential;
    const allCategories = categorySummaries();
    const categories = allCategories.filter((category) => category.total > 0).sort((a, b) => b.total - a.total);
    const max = categories[0]?.total || 1;
    const content = []; header(content, 'Meu Mapa de Custo de Vida', 'Uma fotografia estimada dos seus gastos essenciais mensais.');
    rect(content, 42, 635, 511, 58, '0.878 0.878 0.878');
    text(content, 58, 672, 9, 'CUSTO ESSENCIAL ESTIMADO', true, '0.831 0.043 0.227');
    text(content, 58, 647, 24, money.format(essential), true);
    text(content, 305, 672, 9, 'MARGEM ANTES DE GASTOS NAO ESSENCIAIS', true, '0.831 0.043 0.227');
    text(content, 305, 647, 18, money.format(margin), true);
    text(content, 42, 605, 12, 'Distribuicao dos gastos por categoria', true);
    text(content, 42, 585, 8, 'CATEGORIA', true, '0.176 0.176 0.184'); text(content, 450, 585, 8, 'VALOR', true, '0.176 0.176 0.184');
    let y = 560;
    categories.forEach((category, index) => {
      if (index === 0) rect(content, 42, y - 8, 511, 24, '0.985 0.91 0.93');
      else if (index === 1) rect(content, 42, y - 8, 511, 24, '0.98 0.95 0.96');
      else if (index % 2 === 0) rect(content, 42, y - 8, 511, 24, '0.949 0.957 0.953');
      text(content, 50, y, 10, category.name, index === 0);
      rect(content, 270, y + 1, 150, 7, '0.878 0.878 0.878'); rect(content, 270, y + 1, 150 * (category.total / max), 7, '0.831 0.043 0.227');
      text(content, 450, y, 10, money.format(category.total), true);
      if (index < 2) text(content, 180, y, 7, index === 0 ? 'MAIOR CONTA' : '2a MAIOR', true, '0.831 0.043 0.227');
      y -= 30;
    });
    text(content, 42, y - 12, 11, 'Minha Roda Financeira', true);
    pdfRadar(content, allCategories, 298, y - 105, 74);
    text(content, 42, y - 200, 10, `Entradas estimadas: ${money.format(income)}`, false);
    text(content, 42, y - 220, 10, 'O seu custo essencial e a base para construir a sua reserva de emergencia.', false);
    downloadPdf('meu-mapa-de-custo-de-vida.pdf', content);
  });
  $('#download-reserve').addEventListener('click', () => {
    if (!reserveData) return;
    const d = reserveData; const first = monthsTo(d.goal, d.initial, d.monthly);
    const content = []; header(content, 'Minha Rota para a Reserva', 'Uma projeção baseada na consistência dos seus aportes mensais.');
    const cards = [['Custo essencial', money.format(d.cost)], ['Aporte mensal', money.format(d.monthly)], ['Em 12 meses', money.format(d.twelve)]];
    cards.forEach(([label, value], index) => { const x = 42 + index * 171; rect(content, x, 655, 157, 48, index === 2 ? '0.831 0.043 0.227' : '0.878 0.878 0.878'); text(content, x + 12, 685, 8, label.toUpperCase(), true, index === 2 ? '1 1 1' : '0.176 0.176 0.184'); text(content, x + 12, 665, 16, value, true, index === 2 ? '1 1 1' : '0.176 0.176 0.184'); });
    text(content, 42, 625, 10, `Primeira meta: ${money.format(d.goal)}. ${first === null ? 'Defina um aporte mensal para ver o prazo.' : `Prazo estimado: ${textMonths(first)}.`}`, false);
    text(content, 42, 595, 12, 'Projecao de 12 meses', true);
    rect(content, 42, 565, 511, 24, '0.067 0.122 0.141');
    text(content, 56, 573, 9, 'MES', true, '1 1 1'); text(content, 245, 573, 9, 'APORTE', true, '1 1 1'); text(content, 405, 573, 9, 'ACUMULADO', true, '1 1 1');
    let y = 542;
    Array.from({ length: 12 }, (_, index) => {
      if (index % 2 === 0) rect(content, 42, y - 8, 511, 24, '0.949 0.957 0.953');
      text(content, 56, y, 10, String(index + 1)); text(content, 245, y, 10, money.format(d.monthly)); text(content, 405, y, 10, money.format(d.initial + d.monthly * (index + 1)), true); y -= 28;
    });
    text(content, 42, 190, 9, `Meta de 1 mes essencial: ${money.format(d.cost)} | Meta de 3 meses: ${money.format(d.cost * 3)}`);
    text(content, 42, 170, 9, 'Projecao sem rendimento: o foco e a consistencia do seu plano.', false);
    downloadPdf('minha-rota-para-a-reserva.pdf', content);
  });
})();
