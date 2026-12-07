const tools=[
{id:'calc',name:'Calculadora',desc:'Faça contas básicas com rapidez.',cat:'Matemática',icon:'＋'},
{id:'percent',name:'Calculadora de porcentagem',desc:'Descubra porcentagens e descontos.',cat:'Matemática',icon:'％'},
{id:'rule',name:'Regra de três',desc:'Resolva proporções simples.',cat:'Matemática',icon:'∝'},
{id:'counter',name:'Contador de texto',desc:'Conte palavras, caracteres e linhas.',cat:'Texto',icon:'T'},
{id:'case',name:'Maiúsculas e minúsculas',desc:'Transforme o formato de um texto.',cat:'Texto',icon:'Aa'},
{id:'clean',name:'Limpar linhas repetidas',desc:'Remova linhas duplicadas do texto.',cat:'Texto',icon:'≡'},
{id:'units',name:'Conversor de medidas',desc:'Converta comprimento, massa e temperatura.',cat:'Conversores',icon:'⇄'},
{id:'date',name:'Diferença entre datas',desc:'Calcule o intervalo entre duas datas.',cat:'Datas',icon:'▦'},
{id:'days',name:'Adicionar dias',desc:'Descubra uma data no futuro ou passado.',cat:'Datas',icon:'＋'},
{id:'tasks',name:'Lista de tarefas',desc:'Organize tarefas salvas neste dispositivo.',cat:'Produtividade',icon:'✓'},
{id:'random',name:'Número aleatório',desc:'Gere um número dentro de um intervalo.',cat:'Geradores',icon:'✧'},
{id:'password',name:'Gerador de senha',desc:'Crie uma senha forte para suas contas.',cat:'Geradores',icon:'⌑'}
];
const $=s=>document.querySelector(s), grid=$('#toolsGrid'), dialog=$('#toolDialog'), content=$('#toolContent');
let category='Todos',query='';
function render(){const list=tools.filter(t=>(category==='Todos'||t.cat===category)&&[t.name,t.desc,t.cat].join(' ').toLowerCase().includes(query));grid.innerHTML=list.map(t=>`<button class="tool-card" data-id="${t.id}"><span class="tool-arrow">↗</span><span class="tool-icon">${t.icon}</span><h3>${t.name}</h3><p>${t.desc}</p></button>`).join('');$('#resultCount').textContent=list.length+' ferramenta'+(list.length===1?'':'s');$('#emptyState').hidden=!!list.length;grid.hidden=!list.length}
function field(label,id,placeholder='',type='text'){return `<label class="field"><span>${label}</span><input id="${id}" type="${type}" placeholder="${placeholder}"></label>`}
function area(label,id,placeholder='Cole ou digite seu texto aqui'){return `<label class="field"><span>${label}</span><textarea id="${id}" placeholder="${placeholder}"></textarea></label>`}
function btn(text,action='run'){return `<button class="action-btn" data-action="${action}">${text}</button>`}
function output(text='O resultado aparecerá aqui.'){return `<div class="output" id="output">${text}</div>`}
function openTool(id){const t=tools.find(x=>x.id===id);if(!t)return;$('#dialogTitle').textContent=t.name;$('#dialogCategory').textContent=t.cat;let html='';
switch(id){
case'calc':html=field('Expressão matemática','expr','Ex.: (25 + 15) * 2')+btn('Calcular')+output('Use +, −, ×, ÷ e parênteses.');break;
case'percent':html=field('Valor','val','Ex.: 250','number')+field('Porcentagem (%)','pct','Ex.: 15','number')+btn('Calcular porcentagem')+output();break;
case'rule':html=field('Valor A','a','','number')+field('Valor B','b','','number')+field('Valor C','c','','number')+btn('Calcular valor X')+output('A : B = C : X');break;
case'counter':html=area('Seu texto','txt')+output('0 palavras • 0 caracteres • 0 linhas');break;
case'case':html=area('Texto','txt')+`<button class="action-btn" data-action="upper">MAIÚSCULAS</button><button class="secondary-btn" data-action="lower">minúsculas</button><button class="secondary-btn" data-action="title">Iniciais maiúsculas</button>`+output();break;
case'clean':html=area('Texto','txt')+btn('Remover linhas repetidas')+output();break;
case'units':html=`<label class="field"><span>Tipo de medida</span><select id="kind"><option value="length">Comprimento</option><option value="mass">Massa</option><option value="temp">Temperatura</option></select></label>`+field('Valor','val','','number')+`<label class="field"><span>De</span><select id="from"><option>m</option><option>km</option><option>cm</option><option>mm</option></select></label><label class="field"><span>Para</span><select id="to"><option>km</option><option>m</option><option>cm</option><option>mm</option></select></label>`+btn('Converter')+output();break;
case'date':html=field('Data inicial','d1','','date')+field('Data final','d2','','date')+btn('Calcular diferença')+output();break;
case'days':html=field('Data inicial','d1','','date')+field('Quantidade de dias','qty','Ex.: 30','number')+btn('Calcular data')+output();break;
case'tasks':html=field('Nova tarefa','task','O que você precisa fazer?')+btn('Adicionar tarefa')+`<div id="taskList"></div><p class="muted">As tarefas ficam salvas apenas neste navegador.</p>`;break;
case'random':html=field('Mínimo','min','1','number')+field('Máximo','max','100','number')+btn('Gerar número')+output();break;
case'password':html=field('Quantidade de caracteres','len','16','number')+`<label class="field"><span><input type="checkbox" id="symbols" checked style="width:auto"> Incluir símbolos</span></label>`+btn('Gerar senha')+output();break;
}
content.innerHTML=html;if(id==='units')$('#kind').addEventListener('change',()=>{const k=$('#kind').value;const opts=k==='temp'?['°C','°F','K']:k==='mass'?['g','kg','mg']:['m','km','cm','mm'];$('#from').innerHTML=opts.map(x=>'<option>'+x+'</option>').join('');$('#to').innerHTML=opts.map(x=>'<option>'+x+'</option>').join('')});dialog.showModal();if(id==='counter')$('#txt').addEventListener('input',countText);if(id==='tasks')renderTasks()}
function show(v){const o=$('#output');if(o)o.textContent=v}
function num(id){return Number($('#'+id).value)}
function countText(){const v=$('#txt').value;const words=v.trim()?v.trim().split(/\s+/).length:0;show(words+' palavras • '+v.length+' caracteres • '+(v? v.split('\n').length:0)+' linhas')}
function run(action){const id=$('#dialogTitle').textContent;try{
if(id==='Calculadora'){const s=$('#expr').value;if(!/^[0-9+\-*/().%\s]+$/.test(s))throw Error('Digite apenas uma expressão matemática válida.');const n=Function('"use strict";return ('+s+')')();show(Number.isFinite(n)?String(n):'Não foi possível calcular.')}
else if(id==='Calculadora de porcentagem')show((num('val')*num('pct')/100).toLocaleString('pt-BR',{maximumFractionDigits:8})+' ('+num('pct')+'% de '+num('val')+')');
else if(id==='Regra de três'){if(num('a')===0)throw Error('O valor A não pode ser zero.');show('X = '+(num('b')*num('c')/num('a')).toLocaleString('pt-BR',{maximumFractionDigits:8}))}
else if(id==='Limpar linhas repetidas'){const lines=$('#txt').value.split(/\r?\n/);show([...new Set(lines)].join('\n'))}
else if(id==='Maiúsculas e minúsculas'){const v=$('#txt').value;show(action==='upper'?v.toLocaleUpperCase('pt-BR'):action==='lower'?v.toLocaleLowerCase('pt-BR'):v.toLocaleLowerCase('pt-BR').replace(/(^|\s)\S/g,m=>m.toLocaleUpperCase('pt-BR')))}
else if(id==='Conversor de medidas'){let v=num('val'),from=$('#from').value,to=$('#to').value,kind=$('#kind').value;let factors={m:1,km:1000,cm:.01,mm:.001,g:1,kg:1000,mg:.001};if(kind==='temp'){let c=from==='°F'?(v-32)*5/9:from==='K'?v-273.15:v;let result=to==='°F'?c*9/5+32:to==='K'?c+273.15:c;show(result+' '+to);return}if(kind==='mass'){const opts='<option>g</option><option>kg</option><option>mg</option>';$('#from').innerHTML=opts;$('#to').innerHTML=opts;factors={g:1,kg:1000,mg:.001}}else{const opts='<option>m</option><option>km</option><option>cm</option><option>mm</option>';$('#from').innerHTML=opts;$('#to').innerHTML=opts;factors={m:1,km:1000,cm:.01,mm:.001}}show((v*factors[from]/factors[to]).toLocaleString('pt-BR',{maximumFractionDigits:8})+' '+to)}
else if(id==='Diferença entre datas'){let a=new Date($('#d1').value+'T12:00:00'),b=new Date($('#d2').value+'T12:00:00');if(isNaN(a)||isNaN(b))throw Error('Preencha as duas datas.');show(Math.round(Math.abs(b-a)/86400000)+' dias de diferença.')}
else if(id==='Adicionar dias'){let d=new Date($('#d1').value+'T12:00:00');if(isNaN(d))throw Error('Informe uma data válida.');d.setDate(d.getDate()+num('qty'));show(d.toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'}))}
else if(id==='Número aleatório'){let a=num('min'),b=num('max');if(!Number.isInteger(a)||!Number.isInteger(b)||a>b)throw Error('Informe números inteiros e um máximo maior ou igual ao mínimo.');show(String(Math.floor(Math.random()*(b-a+1))+a))}
else if(id==='Gerador de senha'){let n=Math.max(8,Math.min(64,num('len')||16)),chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'+($('#symbols').checked?'!@#$%&*+-_?':'');let arr=new Uint32Array(n);crypto.getRandomValues(arr);show(Array.from(arr,x=>chars[x%chars.length]).join(''))}
}catch(e){show(e.message||'Confira os valores e tente novamente.')}}
function renderTasks(){let tasks=JSON.parse(localStorage.getItem('utiliza_tasks')||'[]');$('#taskList').innerHTML=tasks.map((t,i)=>`<label class="task-row ${t.done?'done':''}"><input type="checkbox" data-task="${i}" ${t.done?'checked':''}><span>${escapeHtml(t.text)}</span><button class="secondary-btn" data-delete="${i}" style="margin-left:auto;padding:5px 9px">×</button></label>`).join('')}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
grid.addEventListener('click',e=>{const card=e.target.closest('[data-id]');if(card)openTool(card.dataset.id)});
$('#categories').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;category=b.dataset.category;document.querySelectorAll('.category').forEach(x=>x.classList.toggle('active',x===b));render()});
$('#searchInput').addEventListener('input',e=>{query=e.target.value.trim().toLocaleLowerCase('pt-BR');render()});
document.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>{$('#searchInput').value=b.dataset.quick;query=b.dataset.quick;category='Todos';document.querySelectorAll('.category').forEach(x=>x.classList.toggle('active',x.dataset.category==='Todos'));render()});
$('#clearSearch').onclick=()=>{$('#searchInput').value='';query='';render()};
$('#closeDialog').onclick=()=>dialog.close();
content.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;if(a==='run')run();else if(['upper','lower','title'].includes(a))run(a);else if(a==='run')run();else if($('#task')){let v=$('#task').value.trim();if(v){let tasks=JSON.parse(localStorage.getItem('utiliza_tasks')||'[]');tasks.push({text:v,done:false});localStorage.setItem('utiliza_tasks',JSON.stringify(tasks));$('#task').value='';renderTasks()}}});
content.addEventListener('change',e=>{if(e.target.matches('[data-task]')){let t=JSON.parse(localStorage.getItem('utiliza_tasks')||'[]');t[Number(e.target.dataset.task)].done=e.target.checked;localStorage.setItem('utiliza_tasks',JSON.stringify(t));renderTasks()}});
content.addEventListener('click',e=>{const b=e.target.closest('[data-delete]');if(b){let t=JSON.parse(localStorage.getItem('utiliza_tasks')||'[]');t.splice(Number(b.dataset.delete),1);localStorage.setItem('utiliza_tasks',JSON.stringify(t));renderTasks()}});
$('#themeBtn').onclick=()=>{document.body.classList.toggle('dark');localStorage.setItem('utiliza_theme',document.body.classList.contains('dark')?'dark':'light')};
if(localStorage.getItem('utiliza_theme')==='dark')document.body.classList.add('dark');
$('#year').textContent=new Date().getFullYear();render();
document.addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement.tagName!=='INPUT'&&document.activeElement.tagName!=='TEXTAREA'){e.preventDefault();$('#searchInput').focus()}});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));