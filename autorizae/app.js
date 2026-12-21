const project = 'https://jjcaludmpfoztlexmtbt.supabase.co';
const key = 'sb_publishable_8oZPSm7QoI_2Iv2TIlwpQg_Rgoao9yr';
let authorizationDraft = null;
const main = document.querySelector('#main');
const nav = document.querySelector('#nav');
const menuToggle = document.querySelector('#menu-toggle');
function setMenu(open){
 menuToggle.setAttribute('aria-expanded',String(open));
 menuToggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
 nav.classList.toggle('mobile-open',open);
}
menuToggle.onclick=()=>setMenu(menuToggle.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',event=>{
 if(event.key==='Escape' && menuToggle.getAttribute('aria-expanded')==='true'){
   setMenu(false);
   menuToggle.focus();
 }
});
const logout = document.querySelector('#logout');
let session = JSON.parse(sessionStorage.getItem('autorizae-session') || 'null');
let units = [], roles = [], memberships = [], view = null, adminGeral = false;
let activeCondo=null;
let condoChoices=[];
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
async function api(path, method='GET', body, token=session?.access_token) {
  const res = await fetch(project + path,{method,cache:'no-store',headers:{apikey:key,...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body)});
  const data = await res.json().catch(()=>null);
  if(!res.ok) throw new Error(data?.message || data?.msg || data?.error || 'Não foi possível concluir a operação.');
  return data;
}
const rest = (path,method,body) => {
  if(activeCondo){
    const table=path.split('?')[0];
    const column=table==='condominios'?'id':['autorizacoes','rpc/buscar_autorizacoes'].includes(table)?'condominio':null;
    if(column && path.includes('?'))path+='&'+column+'=eq.'+encodeURIComponent(activeCondo);
  }
  return api('/rest/v1/'+path,method,body);
};
function save(value){session=value; if(value) sessionStorage.setItem('autorizae-session',JSON.stringify(value)); else sessionStorage.removeItem('autorizae-session');}
function message(text,error=false){const target=document.querySelector('#form-message') || document.querySelector('#message');if(target){target.textContent=text;target.className=error?'error':'success';}}
function heading(title,subtitle){main.innerHTML='<p class="eyebrow">AUTORIZAÇÕES DE ACESSO</p><h1>'+esc(title)+'</h1><p>'+esc(subtitle)+'</p><p id="message" role="status"></p>';}
function field(name,label,type='text',required=true){return '<label>'+label+'<input name="'+name+'" type="'+type+'" '+(required?'required':'')+'></label>';}
function select(name,label,items){return '<label>'+label+'<select name="'+name+'" required><option value="">Selecione</option>'+items.map(item=>'<option value="'+esc(Array.isArray(item)?item[0]:item)+'">'+esc(Array.isArray(item)?item[1]:item)+'</option>').join('')+'</select></label>';}
function bind(form, action){form.onsubmit=async event=>{event.preventDefault();const button=form.querySelector('button[type=submit]');button.disabled=true;message('');try{await action(Object.fromEntries(new FormData(form)),form);}catch(e){message(e.message,true);}finally{button.disabled=false;}};}
const landingParam=new URLSearchParams(location.search).get('condominio');
const authorizationParam=new URLSearchParams(location.search).get('autorizacao');
let authorizationFocus=/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(authorizationParam||'')?authorizationParam:null;
let authorizationQuery='';
let landingCondo=/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(landingParam||'')?landingParam:null;
const landingSlug=null;
let lodgingLookup;
function resolveLandingCondo(){
 if(!landingSlug)return Promise.resolve();
 return lodgingLookup??=api('/rest/v1/rpc/condominio_por_slug','POST',{endereco:landingSlug},null)
   .then(id=>{landingCondo=id;})
   .catch(()=>{landingCondo=null;lodgingLookup=null;});
}
function condoLandingUrl(condo){
 const url=new URL('/autorizae/',location.origin);
 if(condo)url.searchParams.set('condominio',condo.id);
 return url;
}
let formCondo=null;
let landingIntent=null;
const condoSignupPath='/autorizae/?novo-condominio=1';
function isCondoSignup(){
 return location.pathname==='/autorizae/' && new URLSearchParams(location.search).get('novo-condominio')==='1';
}
function showProductLanding(){
 main.innerHTML=`<section class="landing-portal product-landing">
   <div class="landing-top"><a class="brand" href="/autorizae/"><span>a<i>.</i></span> Autorizaê</a><div class="product-nav"><a href="/autorizae/?funcoes=1">Funções</a><button type="button" id="product-login">Entrar</button></div></div>
   <div class="landing-hero">
     <div class="landing-copy">
       <p class="eyebrow">ESTADIAS POR TEMPORADA</p>
       <h1>Autorizações de hóspedes em um só lugar.</h1>
       <p>Proprietários e administradores de unidades enviam a autorização de acesso e o termo de responsabilidade antes da chegada. A recepção consulta os documentos e os dados da estadia.</p>
       <div class="product-actions"><a class="product-cta" href="${condoSignupPath}">Cadastrar meu condomínio <span aria-hidden="true">→</span></a><a href="#como-funciona">Veja como funciona</a></div>
     </div>
   </div>
   <section class="product-steps" id="como-funciona" aria-labelledby="product-steps-title">
     <h2 id="product-steps-title">Do cadastro à chegada do hóspede</h2>
     <ol class="product-step-grid">
       <li><h3>Gerência</h3><p>Cadastre o condomínio e as unidades, convide a recepção e compartilhe o link do seu portal.</p></li>
       <li><h3>Proprietários e administradores</h3><p>Preencham a autorização pelo link do condomínio com os dados da estadia, dos hóspedes e do veículo, se houver.</p></li>
       <li><h3>Recepção</h3><p>Busque a autorização pelo nome ou pela unidade e confira os dados no momento da chegada.</p></li>
     </ol>
   </section>
   <section class="product-start"><div><h2>Crie o portal do seu condomínio</h2><p>Confirme seu e-mail e escolha o endereço que vai compartilhar com os responsáveis pelas unidades.</p></div><a class="product-cta" href="${condoSignupPath}">Cadastrar meu condomínio <span aria-hidden="true">→</span></a></section>
   <footer class="landing-footer">Desenvolvido pela <strong>Multilagos</strong></footer>
 </section>`;
 main.querySelector('#product-login').onclick=login;
}
function showFunctions(){
 document.body.classList.add('landing-page');
 const back=new URL(location.href);
 back.searchParams.delete('funcoes');
 const features=[
   ['Envio da autorização de acesso','Proprietários e administradores informam a unidade, as datas, os dados do hóspede, os acompanhantes e o veículo, se houver.'],
   ['Termo de responsabilidade','O responsável pela unidade aceita o termo ao enviar a autorização. O sistema gera um PDF que a equipe pode consultar.'],
   ['Consulta na recepção','A equipe busca autorizações por nome, CPF ou unidade e confere os acompanhantes e veículos registrados.'],
   ['Unidades e permissões','A gerência cadastra unidades, convida a equipe e aprova o acesso de proprietários e administradores às respectivas unidades.'],
   ['Portal do condomínio','O condomínio tem um endereço próprio para compartilhar com os responsáveis pelas unidades e pode personalizar o portal com sua marca.'],
   ['Notificações e reenvio','Com o envio de e-mails configurado, o sistema distribui as autorizações aos destinatários definidos. A equipe pode consultar as entregas e reenviar quando necessário.']
 ];
 main.innerHTML=`<section class="landing-portal product-landing">
   <div class="landing-top"><a class="brand" href="/autorizae/"><span>a<i>.</i></span> Autorizaê</a><a id="functions-back">Voltar ao início</a></div>
   <div class="landing-hero"><div class="landing-copy"><h1>O que o Autorizaê faz</h1><p>Reúne o envio da autorização de acesso, o aceite do termo de responsabilidade e a consulta da estadia pela recepção.</p></div></div>
   <section class="product-steps" aria-labelledby="feature-title"><h2 id="feature-title">Funções do sistema</h2><ul class="product-step-grid">${features.map(([title,description])=>'<li><h3>'+esc(title)+'</h3><p>'+esc(description)+'</p></li>').join('')}</ul></section>
   <footer class="landing-footer">Desenvolvido pela <strong>Multilagos</strong></footer>
 </section>`;
 main.querySelector('#functions-back').href=back.pathname+back.search;
}
async function showLanding(){
 document.body.classList.add('landing-page');
 logout.hidden=true;
 menuToggle.hidden=true;
 nav.innerHTML='';
 if(!landingCondo && !landingSlug && !landingParam){showProductLanding();return;}
 const portal=document.createElement('section');
 portal.className='landing-portal';
 portal.innerHTML='<div class="landing-top"><a class="brand" href="/autorizae/"><span>a<i>.</i></span> Autorizaê</a><div class="landing-condo" hidden><img id="landing-logo" alt="" hidden><span id="landing-condo-name"></span></div></div><div class="landing-hero"><div class="landing-copy"><p class="eyebrow">ACESSO DE HÓSPEDES</p><h1>Autorize a entrada dos seus hóspedes</h1><p id="landing-description">Proprietários e administradores de unidades enviam por aqui a autorização de acesso e o termo de responsabilidade para estadias por temporada.</p><div class="actions"><button type="button" id="landing-send" class="primary">Enviar autorização</button><button type="button" id="landing-list">Consultar autorizações</button></div><p class="landing-signup">Primeiro acesso? <button type="button" id="landing-signup">Solicitar cadastro</button></p></div><img id="landing-cover" class="landing-cover" alt="Foto do condomínio" hidden></div><footer class="landing-footer">Desenvolvido pela <strong>Multilagos</strong></footer>';
 main.replaceChildren(portal);
 const functionsLink=document.createElement('a');
 const functionsUrl=new URL(location.href);
 functionsUrl.searchParams.set('funcoes','1');
 functionsUrl.hash='';
 functionsLink.href=functionsUrl.href;
 functionsLink.textContent='Funções do Autorizaê';
 portal.querySelector('.landing-footer').append(functionsLink);
 function enter(target){
   landingIntent=target;
   formCondo=target==='novo'?landingCondo:null;
   view=target;
   if(session){start().catch(error=>message(error.message,true));return;}
   login();
 }
 portal.querySelector('#landing-send').onclick=()=>enter('novo');
 portal.querySelector('#landing-list').onclick=()=>enter('consulta');
 portal.querySelector('#landing-signup').onclick=renderSignup;
 if(!landingCondo){
   if(landingSlug)portal.querySelector('#landing-description').textContent='Não foi possível localizar esse endereço de condomínio. Você pode continuar pelo portal geral do Autorizaê.';
   return;
 }
 try{
   const [brand]=await api('/rest/v1/rpc/marca_publica_condominio','POST',{condominio_id:landingCondo},null);
   if(!brand || !portal.isConnected)return;
   const condo=portal.querySelector('.landing-condo');
   condo.hidden=false;
   portal.querySelector('#landing-condo-name').textContent=brand.nome;
   portal.querySelector('#landing-description').textContent='Proprietários e administradores de unidades enviam por aqui a autorização de acesso e o termo de responsabilidade para estadias em '+brand.nome+'.';
   async function displayImage(asset,selector){
     try{
       const result=await api('/storage/v1/object/sign/capas-formulario/'+landingCondo+'/'+asset,'POST',{expiresIn:180},null);
       if(!result?.signedURL || !portal.isConnected)return;
       const picture=portal.querySelector(selector);
       picture.onload=()=>{
         picture.hidden=false;
         if(asset==='capa')portal.classList.add('has-cover');
       };
       picture.src=project+'/storage/v1'+result.signedURL;
     }catch{}
   }
   if(brand.capa_publica_ativa)displayImage('capa','#landing-cover');
   if(brand.logo_publica_ativa)displayImage('logo','#landing-logo');
 }catch{}
}
function renderCondoSignup(){
 document.body.classList.remove('landing-page');
 nav.replaceChildren();
 menuToggle.hidden=true;
 setMenu(false);
 logout.hidden=!session;
 heading('Cadastre seu condomínio',session?'Você está usando a conta '+session.user.email+'. Escolha o nome e o endereço do novo condomínio.':'Já faz parte de um condomínio? Entre com a mesma conta para cadastrar outro.');
 main.insertAdjacentHTML('afterbegin','<a class="back-to-landing" href="/autorizae/">Voltar ao início</a>');
 const fields=session
   ? '<label>Nome do condomínio<input name="nome_condominio" required minlength="2" maxlength="120"></label><label>Endereço da página<input name="endereco" required minlength="2" maxlength="64" pattern="[a-z0-9]+(-[a-z0-9]+)*" autocomplete="off" placeholder="exemplo: residencial-das-flores"></label>'
   : field('nome','Nome completo')+field('email','E-mail','email')+field('password','Senha','password');
 main.insertAdjacentHTML('beforeend',(!session?'<div class="card"><button type="button" class="primary" id="condo-existing-account">Já tenho conta. Quero cadastrar outro condomínio</button></div>':'')+'<form id="condo-signup" class="card login">'+(!session?'<h2>Criar minha primeira conta</h2>':'')+'<div class="grid">'+fields+'</div><div class="actions"><button type="submit" class="primary">'+(session?'Criar novo condomínio':'Criar minha conta')+'</button></div></form>');
 const form=main.querySelector('#condo-signup');
 if(session){
   const name=form.elements.nome_condominio;
   const address=form.elements.endereco;
   let edited=false;
   address.addEventListener('input',()=>{edited=true;});
   name.addEventListener('input',()=>{
     if(!edited)address.value=name.value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,64).replace(/^-|-$/g,'');
   });
   bind(form,async data=>{
     const id=await rest('rpc/cadastrar_meu_condominio','POST',data);
     activeCondo=id;
     history.replaceState(null,'','/autorizae/');
     view='cadastro';
     await start();
     const condoSelect=main.querySelector('#unit select[name="condominio"]');
     if(condoSelect)condoSelect.value=id;
     message('Seu condomínio está pronto. Cadastre a primeira unidade para começar.');
   });
   return;
 }
 main.querySelector('#condo-existing-account').onclick=login;
 bind(form,async ({nome,email,password})=>{
   if(!nome.trim() || nome.trim().length>150)throw new Error('Informe seu nome completo, com até 150 caracteres.');
   const redirect=new URL(condoSignupPath,location.origin).href;
   const result=await api('/auth/v1/signup?redirect_to='+encodeURIComponent(redirect),'POST',{email,password,data:{nome:nome.trim()}},null);
   if(result?.access_token){save(result);renderCondoSignup();return;}
   login();
   main.querySelector('#login').elements.email.value=email;
   message('Se você já usa este e-mail no Autorizaê, entre com a sua senha atual para cadastrar outro condomínio. Para uma conta nova, confirme o e-mail antes de entrar.');
 });
}
function addBackToLanding(){
 const back=document.createElement('button');
 back.type='button';
 back.className='back-to-landing';
 back.textContent='Voltar ao início';
 back.onclick=showLanding;
 main.prepend(back);
}
async function showLoginBrand(){
 if(!landingCondo)return;
 const identity=document.createElement('div');
 identity.className='login-condo';
 identity.hidden=true;
 identity.innerHTML='<img alt="" hidden><strong></strong>';
 main.querySelector('.eyebrow').before(identity);
 try{
   const [brand]=await api('/rest/v1/rpc/marca_publica_condominio','POST',{condominio_id:landingCondo},null);
   if(!brand || !identity.isConnected)return;
   identity.querySelector('strong').textContent=brand.nome;
   identity.hidden=false;
   if(!brand.logo_publica_ativa)return;
   const result=await api('/storage/v1/object/sign/capas-formulario/'+landingCondo+'/logo','POST',{expiresIn:180},null);
   if(!result?.signedURL || !identity.isConnected)return;
   const logo=identity.querySelector('img');
   logo.onload=()=>{logo.hidden=false;};
   logo.src=project+'/storage/v1'+result.signedURL;
 }catch{}
}
async function renderSignup(){
 document.body.classList.remove('landing-page');
 heading('Crie sua conta','Informe seus dados e solicite acesso às unidades.');
 main.insertAdjacentHTML('beforeend','<div class="actions"><button type="button" id="back-login">Voltar para entrar</button></div>');
 const back=document.querySelector('#back-login');
 back.onclick=()=>login();
 try{
   if(!landingCondo){message('Abra o link de cadastro fornecido pela administração do seu condomínio.',true);return;}
   const available=await api('/rest/v1/rpc/unidades_cadastro','POST',{condominio_id:landingCondo},null);
   if(!back.isConnected)return;
   if(!available.length){message('Ainda não há unidades disponíveis para solicitar acesso.',true);return;}
   main.insertAdjacentHTML('beforeend','<form id="signup"><section class="card"><h2>Dados cadastrais</h2><div class="grid">'+field('nome','Nome completo')+field('cpf','CPF')+field('rg','RG')+field('endereco','Endereço completo')+field('email','E-mail','email')+field('telefone','Telefone ou WhatsApp','tel')+field('password','Senha','password')+'</div></section><section class="card"><h2>Unidades e funções</h2><p>Indique os lofts dos quais você é proprietário ou administrador.</p><div id="signup-links"></div><button type="button" id="signup-add">Adicionar unidade</button></section><div class="actions"><button type="submit" class="primary">Solicitar acesso</button></div></form>');
   const links=document.querySelector('#signup-links');
   const add=document.querySelector('#signup-add');
   function addLink(){
     links.insertAdjacentHTML('beforeend','<div class="grid signup-link">'+select('unidade','Condomínio e unidade',available.map(u=>[u.id,u.condominio+' · '+u.nome]))+select('papel','Seu papel',[['proprietario','Proprietário'],['administrador','Administrador da unidade']])+'<button type="button" class="signup-remove">Remover</button></div>');
     links.lastElementChild.querySelector('button').onclick=event=>{
       event.target.closest('.signup-link').remove();
       updateLinkControls();
     };
     updateLinkControls();
   }
   function updateLinkControls(){
     const groups=[...links.children];
     add.disabled=groups.length>=50;
     groups.forEach(group=>{group.querySelector('button').disabled=groups.length===1;});
   }
   add.onclick=addLink;
   addLink();
   bind(document.querySelector('#signup'),async data=>{
     const cpf=data.cpf.replace(/\D/g,'');
     if(!validCPF(cpf))throw new Error('Informe um CPF válido.');
     const solicitacoes=[...links.children].map(group=>({unidade:group.querySelector('[name="unidade"]').value,papel:group.querySelector('[name="papel"]').value}));
     if(new Set(solicitacoes.map(s=>s.unidade+':'+s.papel)).size!==solicitacoes.length)throw new Error('Remova os vínculos repetidos.');
     const result=await api('/auth/v1/signup','POST',{email:data.email,password:data.password,data:{nome:data.nome,cpf,rg:data.rg,endereco:data.endereco,telefone:data.telefone,solicitacoes}},null);
     if(result?.access_token){save(result);await start();return;}
     login();
     message('Confira o e-mail de confirmação. A gerência do condomínio analisará os vínculos solicitados.');
   });
 }catch(error){if(back.isConnected)message(error.message,true);}
}
function login(){
 document.body.classList.remove('landing-page');
 nav.innerHTML='';menuToggle.hidden=true;setMenu(false);logout.hidden=true;
 heading('Entre na sua conta',isCondoSignup()?'Use seu e-mail e a senha atual para cadastrar outro condomínio.':'Emita e consulte autorizações de acesso do seu condomínio.');
 addBackToLanding();
 showLoginBrand();
 main.insertAdjacentHTML('beforeend','<form id="login" class="card login"><div class="grid">'+field('email','E-mail','email')+field('password','Senha','password')+'</div><div class="actions"><button type="submit" class="primary">Entrar</button><button type="button" id="alternate">Criar conta</button><button type="button" id="recover">Definir ou recuperar senha</button></div></form>');
 const form=document.querySelector('#login');
 document.querySelector('#alternate').onclick=isCondoSignup()?renderCondoSignup:renderSignup;
 document.querySelector('#recover').onclick=()=>renderPasswordRecovery(form.elements.email.value);
 bind(form,async data=>{
   save(await api('/auth/v1/token?grant_type=password','POST',data,null));
   if(landingIntent){view=landingIntent;landingIntent=null;}
   await start();
 });
}
const vehicleCatalog={
 Carro:{
  Audi:['A3','A4','Q3','Q5'],BMW:['Série 3','Série 5','X1','X3','X5'],BYD:['Dolphin','Dolphin Mini','King','Seal','Song Plus'],
  CAOA:['Chery Tiggo 5X','Chery Tiggo 7','Chery Tiggo 8'],Chevrolet:['Agile','Celta','Classic','Cobalt','Cruze','Montana','Onix','Onix Plus','S10','Spin','Tracker','Trailblazer'],
  Citroën:['Aircross','Basalt','C3','C4 Cactus'],Fiat:['Argo','Cronos','Fastback','Fiorino','Mobi','Palio','Pulse','Siena','Strada','Toro','Uno'],
  Ford:['Bronco Sport','EcoSport','Fiesta','Focus','Fusion','Ka','Ranger','Territory'],GWM:['Haval H6','Ora 03'],Honda:['City','Civic','CR-V','Fit','HR-V','WR-V'],
  Hyundai:['Azera','Creta','Elantra','HB20','HB20S','i30','Tucson'],JAC:['E-JS1','J2','J3','T40','T50'],Jeep:['Commander','Compass','Renegade','Wrangler'],
  Kia:['Cerato','Picanto','Sorento','Soul','Sportage','Stonic'],'Land Rover':['Defender','Discovery','Range Rover','Range Rover Evoque'],
  'Mercedes-Benz':['Classe A','Classe C','Classe E','GLA','GLB','GLC'],Mitsubishi:['ASX','Eclipse Cross','L200','Outlander','Pajero'],
  Nissan:['Frontier','Kicks','March','Sentra','Versa'],Peugeot:['2008','208','3008','308','408','Partner'],Porsche:['911','Cayenne','Macan','Panamera','Taycan'],
  RAM:['1500','2500','Rampage'],Renault:['Captur','Duster','Kardian','Kwid','Logan','Master','Oroch','Sandero'],Subaru:['Forester','Impreza','Outback','XV'],
  Suzuki:['Grand Vitara','Jimny','S-Cross','Swift','Vitara'],Toyota:['Corolla','Corolla Cross','Etios','Hilux','RAV4','SW4','Yaris'],
  Volkswagen:['Amarok','Fox','Gol','Golf','Nivus','Polo','Saveiro','T-Cross','Taos','Tera','Tiguan','Up!','Virtus','Voyage'],
  Volvo:['EX30','XC40','XC60','XC90']
 },
 Moto:{
  BMW:['F 800 GS','F 900 GS','G 310 GS','G 310 R','R 1250 GS','R 1300 GS','S 1000 RR'],
  Bajaj:['Dominar 160','Dominar 200','Dominar 250','Dominar 400'],Dafra:['Apache RTR 200','Cruisym 150','NH 190','NH 300'],
  Ducati:['Diavel','Monster','Multistrada','Panigale','Scrambler'],'Harley-Davidson':['Fat Boy','Iron 883','Nightster','Pan America','Street Bob'],
  Haojue:['DK 150','DR 160','Master Ride 150','NK 150'],Honda:['ADV','Biz','CB 300F Twister','CB 500F','CB 500X','CG 160','Elite','NXR 160 Bros','PCX','Pop 110i','Sahara 300','XRE 190','XRE 300'],
  Kawasaki:['Ninja 300','Ninja 400','Ninja 500','Versys 300','Versys 650','Vulcan S','Z400','Z650','Z900'],
  KTM:['200 Duke','390 Adventure','390 Duke','790 Duke'],'Royal Enfield':['Classic 350','Continental GT 650','Hunter 350','Himalayan','Interceptor 650','Meteor 350'],
  Shineray:['JEF 150','JET 125','Phoenix','SHI 175','Worker 125'],Suzuki:['Burgman','GSX-S750','GSX-S1000','Hayabusa','V-Strom 650','V-Strom 1050'],
  Triumph:['Bonneville','Speed 400','Speed Twin','Street Triple','Tiger 900','Tiger 1200'],Yamaha:['Crosser','Factor','Fazer','Fluo','Lander','MT-03','MT-07','NMax','Neo','R3','Ténéré','XMax']
 }
};
const vehicleColors=['Preto','Branco','Cinza','Prata','Amarelo','Vermelho','Azul','Verde','Marrom','Bege','Outros'];
function vehicleFields(){
 return select('tipo','Tipo de veículo',['Carro','Moto'])+field('placa','Placa')
   +'<label>Marca<input name="marca" list="vehicle-brands" required></label><datalist id="vehicle-brands"></datalist>'
   +'<label>Modelo<input name="modelo" list="vehicle-models" required></label><datalist id="vehicle-models"></datalist>'
   +select('cor','Cor',vehicleColors)+field('cor_outra','Informe a cor','text',false);
}
function configureVehicle(container){
 const type=container.querySelector('[name="tipo"]');
 const brand=container.querySelector('[name="marca"]');
 const model=container.querySelector('[name="modelo"]');
 const color=container.querySelector('[name="cor"]');
 const other=container.querySelector('[name="cor_outra"]');
 function updateModels(){
   const brands=vehicleCatalog[type.value]||{};
   const key=Object.keys(brands).find(name=>name.toLocaleLowerCase('pt-BR')===brand.value.trim().toLocaleLowerCase('pt-BR'));
   container.querySelector('#vehicle-models').replaceChildren(...(brands[key]||[]).map(value=>new Option(value)));
 }
 function updateBrands(){
   const brands=Object.keys(vehicleCatalog[type.value]||{}).sort((a,b)=>a.localeCompare(b,'pt-BR'));
   container.querySelector('#vehicle-brands').replaceChildren(...brands.map(value=>new Option(value)));
   updateModels();
 }
 function updateColor(){
   const custom=!container.hidden && color.value==='Outros';
   other.disabled=!custom;
   other.required=custom;
   other.closest('label').hidden=!custom;
 }
 type.addEventListener('change',()=>{brand.value='';model.value='';updateBrands();});
 brand.addEventListener('input',()=>{model.value='';updateModels();});
 color.addEventListener('change',updateColor);
 return ()=>{
   container.querySelectorAll('input,select').forEach(field=>{field.disabled=container.hidden;});
   updateBrands();
   updateColor();
 };
}
function normalizeVehicle(data){
 if(data.cor==='Outros')data.cor=data.cor_outra.trim();
 delete data.cor_outra;
 return data;
}
const countryNames=new Intl.DisplayNames(['pt-BR'],{type:'region'});
const countryCodes='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
const nationalities=countryCodes.map(code=>[code,code==='BR'?'Brasileiro':countryNames.of(code)]).sort((a,b)=>a[1].localeCompare(b[1],'pt-BR'));
const countryDocs={AR:['DNI'],BO:['Cédula de identidade'],CL:['RUN / RUT'],CO:['Cédula de cidadania'],EC:['Cédula de identidade'],ES:['DNI','NIE','NIF'],FR:['Carte nationale d’identité'],GB:['Documento de identidade'],IT:['Carta d’identità','Codice fiscale'],MX:['Credencial INE','CURP'],PE:['DNI'],PT:['Cartão de Cidadão','NIF'],PY:['Cédula de identidade'],US:['State ID','Driver license'],UY:['Cédula de identidade'],VE:['Cédula de identidade']};
function validCPF(cpf){
 if(!/^\d{11}$/.test(cpf)||/^(\d)\1+$/.test(cpf)||['12345678909','01234567890','12345678901','98765432100'].includes(cpf))return false;
 return [9,10].every(length=>{
   const sum=Array.from(cpf.slice(0,length)).reduce((total,digit,index)=>total+Number(digit)*(length+1-index),0);
   return (sum*10%11)%10===Number(cpf[length]);
 });
}
function renderNew(){
 heading('Autorização de Acesso com Termo de Responsabilidade','Formulário de acesso para hospedagem por temporada.');
 main.querySelectorAll(':scope > .eyebrow, :scope > h1, :scope > h1 + p').forEach(element=>element.classList.add('authorization-heading'));
 if(!memberships.length){const pending=requestedLinks.some(link=>link.estado==='pendente');main.insertAdjacentHTML('beforeend','<div class="card">'+(pending?'Seu cadastro está aguardando a aprovação dos vínculos pela gerência do condomínio.':'O formulário aparece quando sua conta tem um vínculo ativo como proprietário ou administrador de uma unidade.')+'</div>');return;}
 const linkedUnits=units.filter(unit=>memberships.some(link=>link.unidade===unit.id));
 if(formCondo)linkedUnits.sort((a,b)=>Number(b.condominios?.id===formCondo)-Number(a.condominios?.id===formCondo));

 main.insertAdjacentHTML('beforeend','<form id="new" class="authorization-form"><div id="authorization-intro"><img id="form-cover" class="authorization-cover" alt="Foto do condomínio" hidden><section class="card"><h2>Antes de preencher</h2><p><strong>Preenchimento exclusivo do proprietário ou administrador da unidade.</strong></p><p>Este formulário permite ao condomínio <strong>controlar o acesso</strong>, <strong>identificar hóspedes e acompanhantes</strong> e <strong>formalizar a responsabilidade pela estadia</strong>.</p><p>Após o envio, a autorização fica disponível em <strong>Autorizações</strong>.</p></section><section class="card"><h2>Unidade</h2><div class="unit-choice">'+select('unidade','Loft que será alugado',linkedUnits.map(u=>[u.id,u.nome]))+'</div></section><section class="card"><h2>Termo de responsabilidade</h2><p>O proprietário autoriza a hospedagem e declara que <strong>assume total responsabilidade pela locação</strong> de sua unidade ao hóspede durante o período informado neste formulário.</p><p>Declara, ainda, que isenta <strong id="authorization-condo">o condomínio da unidade selecionada</strong> de qualquer <strong>responsabilidade administrativa, civil ou criminal</strong> referente à locação.</p><label class="inline"><input type="checkbox" name="aceite" required> <strong>Estou ciente e aceito o termo de responsabilidade.</strong></label><div class="actions"><button id="authorization-next" type="button" class="primary">Avançar</button></div></section></div><fieldset id="authorization-details" class="authorization-step" hidden disabled><section class="card"><h2>Estadia</h2><p id="authorization-unit-label"></p><div class="grid">'+field('entrada','Data de entrada','date')+field('checkin','Horário de check-in','time',false)+field('saida','Data de saída','date')+field('checkout','Horário de check-out','time',false)+'</div></section><section class="card"><h2>Hóspede principal</h2><div class="grid">'+field('nome','Nome completo')+select('pais_codigo','Nacionalidade',nationalities)+select('tipo_documento','Tipo de documento',[])+field('outro_documento','Especifique o tipo','text',false)+field('numero_documento','Número do documento')+field('cpf','CPF do hóspede','text',false)+field('endereco','Endereço completo')+field('cep','CEP ou código postal','text',false)+field('telefone','Celular ou WhatsApp','tel')+'</div></section><section class="card"><h2>Garagem</h2><div class="grid">'+select('garagem','Hóspede pretende usar a garagem?',[['nao','Não'],['agora','Sim, informar agora'],['checkin','Sim, informar no check-in']])+'</div><div class="grid" id="vehicle" hidden>'+vehicleFields()+'</div></section><section class="card"><h2>Acompanhantes</h2><div id="companions"></div><button type="button" id="add">Adicionar acompanhante</button></section><div class="actions"><button id="authorization-back" type="button">Voltar</button><button type="submit" class="primary">Registrar autorização</button></div><p id="form-message" role="status"></p></fieldset></form>');
 const form=document.querySelector('#new');
 const intro=document.querySelector('#authorization-intro');
 const details=document.querySelector('#authorization-details');
 const unitInput=form.elements.unidade;
 const consent=form.elements.aceite;
 const selectedUnit=()=>linkedUnits.find(unit=>unit.id===unitInput.value);
 const condominiums=new Map(linkedUnits.filter(unit=>unit.condominios).map(unit=>[unit.condominios.id,unit.condominios]));
 const cover=document.querySelector('#form-cover');
 function showFormCover(){
   const condo=selectedUnit()?.condominios || (condominiums.size===1?condominiums.values().next().value:null);
   const key=condo?.capa_formulario_ativa?condo.id:'';
   if(cover.dataset.cover!==key)showCoverImage(cover,key);
 }
 function showCondo(){
   const condo=selectedUnit()?.condominios?.nome;
   document.querySelector('#authorization-condo').textContent=condo==='Loft da Prainha'
     ? 'o Condomínio do Edifício Loft da Prainha de Arraial do Cabo (CNPJ 08.574.383/0001-13)'
     : condo ? 'o condomínio '+condo : 'o condomínio da unidade selecionada';
 }
 function showDetails(open){
   intro.hidden=open;
   details.hidden=!open;
   details.disabled=!open;
   if(open)document.querySelector('#authorization-unit-label').textContent=selectedUnit()?.nome || '';
 }
 function advance(){
   if(!unitInput.reportValidity() || !consent.reportValidity())return;
   showDetails(true);
   saveDraft();
   form.elements.entrada.focus();
 }
 document.querySelector('#authorization-next').onclick=advance;
 document.querySelector('#authorization-back').onclick=()=>{
   showDetails(false);
   saveDraft();
   unitInput.focus();
 };
 unitInput.addEventListener('change',()=>{consent.checked=false;showCondo();showFormCover();saveDraft();});
 form.addEventListener('submit',event=>{
   if(!details.hidden)return;
   event.preventDefault();
   event.stopImmediatePropagation();
   advance();
 },true);
 const vehicle=document.querySelector('#vehicle');
 const updateVehicle=configureVehicle(vehicle);
 const other=form.elements.outro_documento;
 const country=form.elements.pais_codigo;
 const documentType=form.elements.tipo_documento;
 const documentNumber=form.elements.numero_documento;
 const guestCPF=form.elements.cpf;
 guestCPF.inputMode='numeric';
 guestCPF.placeholder='11 dígitos';
 country.value='BR';
 form.elements.garagem.value='nao';
 function updateDocumentTypes(preferred){
   const options=country.value==='BR'
     ? ['RG','OAB','CNH']
     : [...new Set([...(countryDocs[country.value]||[]),'Passaporte','Documento nacional de identidade','Outro'])];
   documentType.replaceChildren(...options.map(value=>new Option(value,value)));
   if(options.includes(preferred))documentType.value=preferred;
   updateDocumentField();
 }
 function updateDocumentField(){
   guestCPF.disabled=country.value!=='BR';
   guestCPF.closest('label').hidden=guestCPF.disabled;
   guestCPF.setCustomValidity('');
   documentNumber.closest('label').firstChild.textContent=documentType.value==='RG'?'Número do RG':'Número do documento';
   toggle();
 }
 country.addEventListener('change',()=>{
   documentNumber.value='';
   other.value='';
   updateDocumentTypes();
   saveDraft();
 });
 documentType.addEventListener('change',()=>{
   documentNumber.value='';
   other.value='';
   updateDocumentField();
   saveDraft();
 });
 guestCPF.addEventListener('input',()=>guestCPF.setCustomValidity(''));
 function toggle(){vehicle.hidden=form.elements.garagem.value!=='agora';updateVehicle();other.disabled=form.elements.tipo_documento.value!=='Outro';other.required=!other.disabled;other.closest('label').hidden=other.disabled;}
 form.elements.garagem.onchange=toggle;updateDocumentTypes();
 const companions=document.querySelector('#companions');
 const add=document.querySelector('#add');
 function renumberCompanions(){
   [...companions.children].forEach((group,index)=>{
     const number=index+1;
     group.querySelector('legend').textContent='Acompanhante '+number;
     group.querySelector('button').setAttribute('aria-label','Remover acompanhante '+number);
     for(const input of group.querySelectorAll('input'))input.name=input.name.replace(/\d+$/,String(number));
   });
   add.disabled=companions.children.length>=5;
 }
 function addCompanion(){
   const number=companions.children.length+1;
   companions.insertAdjacentHTML('beforeend','<fieldset class="companion-group"><legend>Acompanhante '+number+'</legend><div class="grid">'+field('acom_nome_'+number,'Nome completo')+field('acom_parentesco_'+number,'Grau de parentesco')+field('acom_doc_'+number,'CPF ou passaporte')+'</div><button type="button" class="remove-companion">Remover acompanhante</button></fieldset>');
   renumberCompanions();
 }
 function saveDraft(){
   authorizationDraft={count:companions.children.length,detailsOpen:!details.hidden,values:Object.fromEntries(Array.from(form.querySelectorAll('[name]'),input=>[input.name,input.type==='checkbox'?input.checked:input.value]))};
 }
 add.onclick=()=>{addCompanion();saveDraft();};
 companions.addEventListener('click',event=>{
   const remove=event.target.closest('.remove-companion');
   if(!remove)return;
   remove.closest('fieldset').remove();
   renumberCompanions();
   saveDraft();
   add.focus();
 });
 form.addEventListener('input',saveDraft);
 form.addEventListener('change',saveDraft);
 if(authorizationDraft){
   const {values,count}=authorizationDraft;
   if(nationalities.some(([iso])=>iso===values.pais_codigo))country.value=values.pais_codigo;
   updateDocumentTypes(values.tipo_documento);
   for(let index=0;index<count;index++)addCompanion();
   for(const [name,value] of Object.entries(values)){
     const input=form.elements.namedItem(name);
     if(!input || input===country || input===documentType)continue;
     if(input.type==='checkbox')input.checked=value;
     else input.value=value;
   }
   if(!form.elements.garagem.value)form.elements.garagem.value='nao';
   toggle();
   if(authorizationDraft.detailsOpen && selectedUnit() && consent.checked)showDetails(true);
 }
 showCondo();
 showFormCover();
 bind(form,async data=>{const {unidade,...dados}=data;normalizeVehicle(dados);dados.aceite=consent.checked;dados.nacionalidade=country.value==='BR'?'Brasileiro':countryNames.of(country.value);dados.numero_documento=dados.numero_documento.trim();if(dados.cpf?.trim()){const cpf=dados.cpf.replace(/\D/g,'');if(!/^[\d.\s-]+$/.test(dados.cpf)||!validCPF(cpf)){guestCPF.setCustomValidity('Informe um CPF válido com 11 dígitos.');guestCPF.reportValidity();return;}dados.cpf=cpf;}dados.acompanhantes=Array.from({length:companions.children.length},(_,i)=>({nome:dados['acom_nome_'+(i+1)],parentesco:dados['acom_parentesco_'+(i+1)],documento:dados['acom_doc_'+(i+1)]}));for(const name of Object.keys(dados))if(name.startsWith('acom_'))delete dados[name];message('Registrando autorização…');const id=await rest('rpc/emitir','POST',{unidade_id:unidade,formulario:dados}).catch(error=>{if(error.message.includes('Unidade sem proprietário ativo'))throw new Error('Este loft ainda está sem proprietário ativo. Vincule um proprietário em Unidades e vínculos e volte para concluir. Seu rascunho continua nesta aba.');throw error;});authorizationDraft=null;let pending=false;try{await api('/functions/v1/emitir-pdf','POST',{id,send_email:true});}catch{pending=true;}view='consulta';await render();message(pending?'Autorização registrada. Gere o PDF na consulta.':'Autorização e PDF registrados.',pending);});
}
const sentAt = new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'medium',timeZone:'America/Sao_Paulo'});

function vehicleDetails(authorization){
 const columns=[['tipo','Tipo'],['placa','Placa'],['marca','Marca'],['modelo','Modelo'],['cor','Cor']];
 const registered=authorization.veiculos.map(vehicle=>({
   source:vehicle.origem==='autorizacao'?'Autorização inicial':'Check-in', data:vehicle.dados
 }));
 if(!registered.length)return '<p>Nenhum veículo vinculado a esta autorização.</p>';
 return '<ul class="vehicle-list">'+registered.map(vehicle=>'<li><strong>'+vehicle.source+'</strong><dl>'+columns.map(([key,label])=>'<div><dt>'+label+'</dt><dd>'+esc(vehicle.data[key] || 'Não informado')+'</dd></div>').join('')+'</dl></li>').join('')+'</ul>';
}

function companionDetails(companions){
 if(!companions.length)return '<p>Nenhum acompanhante vinculado a esta autorização.</p>';
 const fields=[['nome','Nome completo'],['parentesco','Grau de parentesco'],['documento','CPF ou passaporte']];
 return '<ul class="vehicle-list">'+companions.map((companion,index)=>
   '<li><strong>Acompanhante '+(index+1)+'</strong><dl>'+fields.map(([key,label])=>
     '<div><dt>'+label+'</dt><dd>'+esc(companion[key] || 'Não informado')+'</dd></div>'
   ).join('')+'</dl></li>'
 ).join('')+'</ul>';
}

async function renderList(){
 heading('Autorizações','Consulte os registros de acesso e os documentos disponíveis.');
 main.insertAdjacentHTML('beforeend','<form id="authorization-search" class="card"><div class="grid">'+field('busca','Buscar por CPF, nome ou loft','search',false)+'</div><div class="actions"><button type="submit" class="primary">Buscar</button><button type="button" id="clear-authorization-search">Ver todas</button></div></form>');
 const search=main.querySelector('#authorization-search');
 search.elements.busca.value=authorizationQuery;
 function clearFocus(){
   authorizationFocus=null;
   const url=new URL(location.href);
   url.searchParams.delete('autorizacao');
   history.replaceState(null,'',url);
 }
 bind(search,async data=>{clearFocus();authorizationQuery=data.busca.trim();await renderList();});
 search.querySelector('#clear-authorization-search').onclick=()=>{clearFocus();authorizationQuery='';renderList().catch(error=>message(error.message,true));};
 const query=new URLSearchParams({
   select:'id,numero_reserva,unidade,condominio,solicitante,dados,emissor,criado,revisao,pdf_path,entregas(destino,status,atualizado),veiculos(id,dados,criado,origem),observacoes_autorizacao(anotacao)',
   order:'criado.desc,id.desc',limit:'100'
 });
 const rows=await rest('rpc/buscar_autorizacoes?'+query,'POST',{termo:authorizationQuery,autorizacao_id:authorizationFocus});
 if(!search.isConnected)return;
 if(authorizationFocus && rows.length)main.insertAdjacentHTML('beforeend','<p><strong>Autorização '+esc(String(rows[0].numero_reserva).padStart(3,'0'))+'</strong></p>');

 main.insertAdjacentHTML('beforeend','<section class="card table-wrap"><table><thead><tr><th scope="col">Veículos</th><th scope="col">Acompanhantes</th><th>Enviada em</th><th scope="col">ID - Autorização/Reserva</th><th>Loft</th><th>Hóspede</th><th>Entrada</th><th>Saída</th><th>Revisão</th><th>Entregas</th><th>Ações</th></tr></thead><tbody>'+rows.map((r,i)=>{ const companions=Array.isArray(r.dados.acompanhantes)?r.dados.acompanhantes.filter(Boolean):[]; return '<tr><td><button type="button" class="vehicle-toggle'+(r.veiculos.length?' vehicle-toggle--registered':' ')+'" data-vehicles="'+i+'" aria-expanded="false" aria-controls="vehicles-'+i+'" aria-label="Mostrar veículos">+</button></td><td><button type="button" class="vehicle-toggle'+(companions.length?' vehicle-toggle--registered':'')+'" data-companions="'+i+'" aria-expanded="false" aria-controls="companions-'+i+'" aria-label="Mostrar acompanhantes">+</button></td><td>'+esc(sentAt.format(new Date(r.criado)))+'</td><td><code>'+esc(String(r.numero_reserva).padStart(3,'0'))+'</code></td><td>'+esc(r.emissor.unidade)+'</td><td>'+esc(r.dados.nome)+'</td><td>'+esc(r.dados.entrada)+'</td><td>'+esc(r.dados.saida)+'</td><td>'+esc(r.revisao)+'</td><td>'+'<button type="button" class="delivery-details" data-deliveries="'+i+'" aria-haspopup="dialog">Ver detalhes</button>'+'</td><td>'+'<select class="authorization-actions" data-actions="'+i+'" aria-label="Ações da autorização '+esc(String(r.numero_reserva).padStart(3,'0'))+'"><option value="">Ações</option>'+(r.pdf_path?'<option value="pdf">Abrir PDF</option>':'<option value="generate">Gerar PDF</option>')+(allowed('registrar_veiculo',r.condominio)&&!r.veiculos.length?'<option value="vehicle">Registrar veículo</option>':'')+(allowed('ver_envios',r.condominio)?'<option value="resend">Reenviar e-mails</option>':'')+(allowed('ver_envios',r.condominio)||canManageCondo(r.condominio)?'<option value="notes">Observações</option>':'')+'</select></td></tr><tr id="vehicles-'+i+'" hidden><td colspan="11">'+vehicleDetails(r)+'</td></tr><tr id="companions-'+i+'" hidden><td colspan="11">'+companionDetails(companions)+'</td></tr>'; }).join('')+'</tbody></table>'+(rows.length?'':'<p>Nenhuma autorização encontrada.</p>')+'</section><div id="detail"></div>');
 main.querySelectorAll('[data-vehicles], [data-companions]').forEach(button=>button.onclick=()=>{
   const detail=document.getElementById(button.getAttribute('aria-controls'));
   const label=button.hasAttribute('data-companions')?'acompanhantes':'veículos';
   detail.hidden=!detail.hidden;
   button.textContent=detail.hidden?'+':'−';
   button.setAttribute('aria-expanded',String(!detail.hidden));
   button.setAttribute('aria-label',(detail.hidden?'Mostrar ':'Ocultar ')+label);
 });
 main.querySelectorAll('[data-deliveries]').forEach(button=>button.onclick=()=>showDeliveryDetails(rows[Number(button.dataset.deliveries)],button));
 main.querySelectorAll('[data-actions]').forEach(control=>control.onchange=async()=>{
   const action=control.value;
   const index=Number(control.dataset.actions);
   const row=rows[index];
   control.value='';
   switch(action){
     case 'pdf':
       await openPDF(row);
       break;
     case 'generate':
       control.disabled=true;
       message('Gerando PDF…');
       try{
         await api('/functions/v1/emitir-pdf','POST',{id:row.id,send_email:true});
         await render();
         message('PDF gerado.');
       }catch(error){
         message(error.message,true);
       }finally{
         control.disabled=false;
       }
       break;
     case 'vehicle': {
       const detail=document.querySelector('#detail');
       detail.innerHTML='<form class="card"><h2>Veículo no check-in</h2><div class="grid">'+vehicleFields()+'</div><div class="actions"><button type="submit" class="primary">Salvar veículo</button></div></form>';
       configureVehicle(detail)();
       bind(detail.querySelector('form'),async data=>{
         const vehicleId=await rest('rpc/registrar_veiculo','POST',{autorizacao_id:row.id,cadastro:normalizeVehicle(data)});
         let result;
         try{result=await api('/functions/v1/emitir-pdf','POST',{id:row.id,action:'garage',vehicle_id:vehicleId});}
         catch{result=null;}
         await renderList();
         main.querySelector('[data-vehicles="'+index+'"]')?.click();
         message(result?.email?.accepted?'Veículo registrado e enviado ao Trello garagem.':result?.email?.pending||!result?'Veículo registrado. Confira a entrega ao Trello garagem nos detalhes.':'Veículo registrado. Nenhum novo envio à garagem foi iniciado.',Boolean(result?.email?.pending||!result));
       });
       detail.scrollIntoView({block:'nearest'});
       break;
     }
     case 'notes':
       showAuthorizationNotes(row);
       break;
     case 'resend':
       renderEmailRecipients(row);
       break;
   }
 });
}
function showAuthorizationNotes(row){
 const editable=allowed('ver_envios',row.condominio)||canManageCondo(row.condominio);
 if(!editable)return;
 const dialog=document.createElement('dialog');
 dialog.className='delivery-dialog';
 dialog.setAttribute('aria-labelledby','authorization-notes-title');
 dialog.innerHTML='<div class="delivery-dialog-heading"><h2 id="authorization-notes-title">Observações da autorização '+esc(String(row.numero_reserva).padStart(3,'0'))+'</h2><form method="dialog"><button type="submit">Fechar</button></form></div>'+
   '<form id="authorization-note-form"><label>Anotação interna da recepção<textarea name="observacao" rows="5" maxlength="2000" '+(editable?'':'readonly')+'></textarea></label>'+(editable?'<div class="actions"><button type="submit" class="primary">Salvar observação</button></div>':'')+'<p role="status"></p></form>';
 const form=dialog.querySelector('#authorization-note-form');
 form.elements.observacao.value=(Array.isArray(row.observacoes_autorizacao)?row.observacoes_autorizacao[0]?.anotacao:row.observacoes_autorizacao?.anotacao)||'';
 if(editable)form.onsubmit=async event=>{
   event.preventDefault();
   const button=form.querySelector('button');
   const status=form.querySelector('[role="status"]');
   button.disabled=true;
   try{
     const anotacao=form.elements.observacao.value.trim();
     await rest('rpc/editar_observacao_autorizacao','POST',{autorizacao_id:row.id,anotacao});
     row.observacoes_autorizacao={anotacao};
     status.className='success';
     status.textContent='Observação salva.';
   }catch(error){status.className='error';status.textContent=error.message;}
   finally{button.disabled=false;}
 };
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 dialog.showModal();
}
function showDeliveryDetails(row,trigger){
 const dialog=document.createElement('dialog');
 dialog.className='delivery-dialog';
 dialog.setAttribute('aria-labelledby','delivery-title');
 const number=String(row.numero_reserva).padStart(3,'0');
 const rows=row.entregas.slice().sort((a,b)=>Date.parse(b.atualizado)-Date.parse(a.atualizado));
 dialog.innerHTML='<div class="delivery-dialog-heading"><h2 id="delivery-title">Entregas da autorização '+esc(number)+'</h2><form method="dialog"><button type="submit" autofocus>Fechar</button></form></div>'+
   (rows.length?'<ul class="delivery-list">'+rows.map(delivery=>{
     const sent=['Aceito pelo Google','Aceito pelo provedor','Teste aceito pelo Google'].includes(delivery.status);
     const status=sent?'Enviado':delivery.status;
     const updated=delivery.atualizado?sentAt.format(new Date(delivery.atualizado)):'';
     return '<li><div><strong>'+esc(delivery.destino)+'</strong><span>'+esc(updated)+'</span></div><span class="'+(sent?'delivery-sent':'')+'">'+esc(status)+'</span></li>';
   }).join('')+'</ul>':'<p>Nenhuma tentativa de envio registrada.</p>');
 dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus();},{once:true});
 document.body.append(dialog);
 dialog.showModal();
}
function renderEmailRecipients(row){
 const destinations=[['E-mail · solicitante','Solicitante'],['E-mail · proprietário','Proprietário'],['E-mail · recepção','Recepção'],['Trello','Trello recepção'],...(row.veiculos.length?[['Trello garagem','Trello garagem']]:[])];
 const detail=document.querySelector('#detail');
 detail.innerHTML='<form class="card"><h2>Reenviar autorização '+esc(String(row.numero_reserva).padStart(3,'0'))+'</h2><p>Escolha quem deve receber o PDF.</p><label class="inline"><input type="checkbox" id="resend-all"> Todos</label>'+destinations.map(([value,label])=>'<label class="inline"><input type="checkbox" name="recipient" value="'+esc(value)+'"> '+label+'</label>').join('')+'<div class="actions"><button type="submit" class="primary">Reenviar</button><button type="button" id="resend-cancel">Cancelar</button></div><p id="form-message" role="status"></p></form>';
 const form=detail.querySelector('form');
 const all=form.querySelector('#resend-all');
 const boxes=[...form.querySelectorAll('[name="recipient"]')];
 all.onchange=()=>boxes.forEach(box=>{box.checked=all.checked;});
 boxes.forEach(box=>box.onchange=()=>{
   all.checked=boxes.every(item=>item.checked);
   all.indeterminate=!all.checked && boxes.some(item=>item.checked);
 });
 form.querySelector('#resend-cancel').onclick=()=>{detail.innerHTML='';};
 bind(form,async ()=>{
   const recipients=boxes.filter(box=>box.checked).map(box=>box.value);
   if(!recipients.length)throw new Error('Selecione pelo menos um destinatário.');
   message('Processando o reenvio…');
   const result=await api('/functions/v1/emitir-pdf','POST',{id:row.id,retry_email:true,recipients});
   if(!result.email){message('A integração com o Google ainda precisa ser ativada.',true);return;}
   await renderList();
   const {accepted,pending,error,test}=result.email;
   if(error || pending)message(error || 'Confira as pendências na coluna Entregas.',true);
   else if(accepted)message(test?'E-mail de teste enviado.':'E-mails enviados aos destinatários selecionados.');
   else message('Nenhum envio novo foi iniciado.');
 });
 detail.scrollIntoView({block:'nearest'});
 all.focus();
}
async function openPDF(row){
 const preview=window.open('about:blank','_blank');
 if(!preview){message('Permita a abertura de uma nova guia para visualizar o PDF.',true);return;}
 preview.opener=null;
 preview.document.title='Abrindo PDF';
 preview.document.body.textContent='Carregando documento…';
 try{
   const pdfPath=row.pdf_path.endsWith('/autorizacao-v2.pdf')
     ? row.pdf_path
     : (await api('/functions/v1/emitir-pdf','POST',{id:row.id})).path;
   if(!pdfPath)throw new Error('Não foi possível gerar o PDF no novo modelo.');
   row.pdf_path=pdfPath;
   const path=pdfPath.split('/').map(encodeURIComponent).join('/');
   const documentResponse=await fetch(project+'/storage/v1/object/authenticated/termos/'+path,{
     headers:{apikey:key,Authorization:'Bearer '+session.access_token},cache:'no-store'
   });
   if(!documentResponse.ok)throw new Error('PDF indisponível para esta conta.');
   const pdf=URL.createObjectURL(new Blob([await documentResponse.arrayBuffer()],{type:'application/pdf'}));
   if(preview.closed){URL.revokeObjectURL(pdf);return;}
   preview.location.replace(pdf);
   const monitor=setInterval(()=>{
     if(!preview.closed)return;
     clearInterval(monitor);
     URL.revokeObjectURL(pdf);
   },1000);
 }catch(error){
   preview.close();
   message(error.message,true);
 }
}
async function renderVinculosList(){
 const section=document.createElement('section');
 section.className='card links-directory';
 section.innerHTML='<h2>Vínculos por pessoa</h2><p>Busque um responsável por nome, e-mail ou loft e confira as unidades vinculadas a ele.</p><div class="grid">'+field('busca_vinculo','Nome ou e-mail','search',false)+select('filtro_unidade','Unidade',[['todas','Todas as unidades']])+select('filtro_estado','Situação',[['ativos','Vínculos ativos'],['todos','Ativos e encerrados'],['encerrados','Vínculos encerrados']])+'</div><div id="links-results" aria-live="polite"><p>Carregando vínculos…</p></div>';
 main.append(section);
 const rows=[];
 const pageSize=200;
 for(let offset=0;;offset+=pageSize){
   const page=await rest('rpc/listar_vinculos_gestao?order=nome,pessoa_id,condominio,unidade,id&limit='+pageSize+'&offset='+offset);
   rows.push(...(activeCondo?page.filter(row=>units.some(unit=>unit.id===row.unidade_id)):page));
   if(page.length<pageSize)break;
 }
 if(!section.isConnected)return;
 const search=section.querySelector('[name="busca_vinculo"]');
 const unit=section.querySelector('[name="filtro_unidade"]');
 const state=section.querySelector('[name="filtro_estado"]');
 const results=section.querySelector('#links-results');
 const choices=new Map(rows.map(row=>[row.unidade_id,row.condominio+' · '+row.unidade]));
 for(const [id,label] of [...choices].sort((a,b)=>a[1].localeCompare(b[1],'pt-BR',{numeric:true})))unit.add(new Option(label,id));
 unit.value='todas';
 state.value='ativos';
 const normalize=value=>String(value??'').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu,'');
 function draw(){
   const groups=new Map();
   for(const link of rows){
     if(state.value==='ativos' && link.fim || state.value==='encerrados' && !link.fim)continue;
     if(!groups.has(link.pessoa_id))groups.set(link.pessoa_id,[]);
     groups.get(link.pessoa_id).push(link);
   }
   const term=normalize(search.value.trim());
   results.innerHTML=[...groups.values()].filter(links=>{
     const [person]=links;
     return (normalize(person.nome).includes(term)||normalize(person.email).includes(term))&&(unit.value==='todas'||links.some(link=>link.unidade_id===unit.value));
   }).map(links=>{
     const [person]=links;
     return '<article class="person-links"><h3>'+esc(person.nome||person.email)+'</h3><p>'+esc(person.email)+'</p><ul>'+links.map(link=>{
       const status=link.fim?'Encerrado em '+sentAt.format(new Date(link.fim)):'Ativo';
       const role=link.papel==='proprietario'?'Proprietário':'Administrador da unidade';
       return '<li><div><strong>'+esc(link.unidade)+'</strong><span>'+esc(link.condominio+' · '+role+' · '+status)+'</span></div>'+(link.fim?'':'<button type="button" data-end-link="'+esc(link.id)+'">Desvincular</button>')+'</li>';
     }).join('')+'</ul></article>';
   }).join('')||'<p>Nenhum vínculo encontrado para esses filtros.</p>';
 }
 search.oninput=draw;
 unit.onchange=draw;
 state.onchange=draw;
 results.addEventListener('click',async event=>{
   const button=event.target.closest('[data-end-link]');
   if(!button)return;
   const link=rows.find(row=>row.id===button.dataset.endLink);
   if(!link || !window.confirm('Desvincular '+(link.nome||link.email)+' da unidade '+link.unidade+'?'))return;
   button.disabled=true;
   try{
     const ended=await rest('rpc/encerrar_vinculo_gestao','POST',{vinculo_id:link.id});
     if(ended){
       link.fim=new Date().toISOString();
       draw();
       message('Vínculo encerrado. O histórico foi preservado.');
     }else{
       await start();
       message('Esse vínculo já estava encerrado.');
     }
   }catch(error){message(error.message,true);button.disabled=false;}
 });
 draw();
}
function parseDelimited(text){
 const sample=text.split(/\r?\n/,1)[0];
 const separator=(sample.match(/;/g)||[]).length>(sample.match(/,/g)||[]).length?';':',';
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){
   const char=text[i];
   if(char==='"' && (quoted || !cell)){
     if(quoted && text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;
   }else if(!quoted && char===separator){row.push(cell);cell='';}
   else if(!quoted && (char==='\n'||char==='\r')){
     if(char==='\r'&&text[i+1]==='\n')i++;
     rows.push([...row,cell]);row=[];cell='';
   }else cell+=char;
 }
 if(quoted)throw new Error('O CSV contém um campo com aspas abertas.');
 if(row.length||cell)rows.push([...row,cell]);
 return rows;
}
async function readExcelRows(file){
 if(file.size>8*1024*1024)throw new Error('Use uma planilha de até 8 MB.');
 if(/\.csv$/i.test(file.name))return parseDelimited((await file.text()).replace(/^\uFEFF/,''));
 if(!/\.xlsx$/i.test(file.name))throw new Error('Selecione um arquivo XLSX ou CSV.');
 const bytes=new Uint8Array(await file.arrayBuffer()), data=new DataView(bytes.buffer);
 const u16=i=>data.getUint16(i,true),u32=i=>data.getUint32(i,true);
 const decoder=new TextDecoder();
 let end=bytes.length-22;
 while(end>=Math.max(0,bytes.length-65557)&&u32(end)!==0x06054b50)end--;
 if(end<Math.max(0,bytes.length-65557))throw new Error('O arquivo XLSX está inválido.');
 const entries=new Map();
 let cursor=u32(end+16);
 for(let i=0;i<u16(end+10);i++){
   if(u32(cursor)!==0x02014b50)throw new Error('O arquivo XLSX está inválido.');
   const filenameLength=u16(cursor+28),name=decoder.decode(bytes.subarray(cursor+46,cursor+46+filenameLength));
   entries.set(name,{method:u16(cursor+10),size:u32(cursor+20),expanded:u32(cursor+24),offset:u32(cursor+42)});
   cursor+=46+filenameLength+u16(cursor+30)+u16(cursor+32);
 }
 async function xml(name){
   const e=entries.get(name);
   if(!e)return null;
   if(e.expanded>10*1024*1024||![0,8].includes(e.method))throw new Error('Esta planilha excede o tamanho suportado.');
   const start=e.offset+30+u16(e.offset+26)+u16(e.offset+28);
   const content=bytes.subarray(start,start+e.size);
   const text=e.method===0?decoder.decode(content):await new Response(new Blob([content]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
   const doc=new DOMParser().parseFromString(text,'application/xml');
   if(doc.querySelector('parsererror'))throw new Error('Não foi possível ler a planilha.');
   return doc;
 }
 const [workbook,links,strings]=await Promise.all([xml('xl/workbook.xml'),xml('xl/_rels/workbook.xml.rels'),xml('xl/sharedStrings.xml')]);
 const first=workbook?.getElementsByTagName('sheet')[0];
 const id=first?.getAttribute('r:id');
 const link=[...(links?.getElementsByTagName('Relationship')||[])].find(entry=>entry.getAttribute('Id')===id);
 const target=link?.getAttribute('Target')||'worksheets/sheet1.xml';
 const sheet=await xml(target.startsWith('/')?target.slice(1):'xl/'+target);
 if(!sheet)throw new Error('Nenhuma aba foi encontrada.');
 const shared=[...(strings?.getElementsByTagName('si')||[])].map(item=>[...item.getElementsByTagName('t')].map(t=>t.textContent).join(''));
 return [...sheet.getElementsByTagName('row')].map(element=>{
   const row=[];
   for(const cell of element.getElementsByTagName('c')){
     const address=cell.getAttribute('r')||'A1';
     const column=[...address.match(/^[A-Z]+/)?.[0]||'A'].reduce((a,l)=>a*26+l.charCodeAt(0)-64,0)-1;
     const value=cell.getElementsByTagName('v')[0]?.textContent||'';
     const type=cell.getAttribute('t');
     row[column]=type==='s'?shared[Number(value)]||'':type==='inlineStr'?[...cell.getElementsByTagName('t')].map(t=>t.textContent).join(''):value;
   }
   return row;
 });
}
function mapImportRows(rows,kind){
 const header=rows.shift()||[];
 const key=value=>String(value||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,'');
 const aliases={unidade:['unidade','loft','nomedaunidade'],nome:['nome','nomecompleto','nomeproprietario','nomedoadministrador'],email:['email','emailproprietario','emailadministrador'],cpf:['cpf','cpfproprietario','cpfadministrador'],papel:['papel','perfil','funcao'],rg:['rg','rgproprietario'],endereco:['endereco','enderecocompleto','enderecoproprietario'],telefone:['telefone','whatsapp','telefonewhatsapp','celular']};
 const columns=kind==='unidades'?['unidade']:Object.keys(aliases);
 const indexes=Object.fromEntries(columns.map(name=>[name,header.findIndex(value=>aliases[name].includes(key(value)))]));
 const required=kind==='unidades'?['unidade']:['unidade','nome','email','cpf','papel'];
 const missing=required.filter(name=>indexes[name]<0);
 if(missing.length)throw new Error('A planilha precisa das colunas '+missing.join(', ')+'.');
 return rows.filter(row=>row.some(value=>String(value||'').trim())).map(row=>{
   const item=Object.fromEntries(columns.map(name=>[name,String(row[indexes[name]]??'').trim()]));
   if(kind==='vinculos'&&/^\d{1,10}$/.test(item.cpf))item.cpf=item.cpf.padStart(11,'0');
   return item;
 });
}
async function renderImport(){
 heading('Importar planilha','Cadastre unidades ou importe responsáveis e vínculos em lote.');
 renderSettingsMenu();
 const condos=await managedCondos();
 main.insertAdjacentHTML('beforeend','<form id="bulk-import" class="card"><div class="grid">'+select('condominio','Condomínio',condos.map(c=>[c.id,c.nome]))+select('tipo','Tipo de importação',[['unidades','Unidades'],['vinculos','Responsáveis e vínculos']])+'<label>Planilha Excel ou CSV<input type="file" name="arquivo" accept=".xlsx,.csv" required></label></div><p>Use a primeira aba. Importe as unidades primeiro. Contas novas têm o vínculo liberado ao confirmar o e-mail e informar o mesmo CPF.</p><div class="actions"><button type="button" id="import-template">Baixar modelo</button><button type="submit" class="primary">Revisar planilha</button></div></form><div id="import-preview"></div>');
 const form=main.querySelector('#bulk-import');
 const preview=main.querySelector('#import-preview');
 const pending=document.createElement('details');
 pending.className='card';
 pending.innerHTML='<summary>Vínculos importados aguardando ativação</summary><div class="pending-imports"></div>';
 main.append(pending);
 if(condos.length===1)form.elements.condominio.value=condos[0].id;
 async function reloadPending(){
   const condo=form.elements.condominio.value;
   const content=pending.querySelector('.pending-imports');
   if(!condo){content.innerHTML='<p>Selecione o condomínio.</p>';return;}
   const rows=await rest('rpc/pendencias_importacao','POST',{c:condo});
   if(form.elements.condominio.value!==condo || !pending.isConnected)return;
   content.innerHTML=rows.length?'<ul>'+rows.map(row=>'<li>'+esc(row.nome+' · '+row.email+' · '+row.unidade+' · '+row.papel)+'</li>').join('')+'</ul>':'<p>Nenhum vínculo pendente neste condomínio.</p>';
 }
 form.querySelector('#import-template').onclick=()=>{
   const kind=form.elements.tipo.value;
   const sample=kind==='vinculos'?'unidade;nome;email;cpf;papel;rg;endereco;telefone\r\nLoft 101;Pessoa de exemplo;pessoa@example.com;52998224725;administrador;;;':'unidade\r\nLoft 101\r\nLoft 102';
   const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\uFEFF',sample],{type:'text/csv;charset=utf-8'}));link.download='modelo-'+(kind||'unidades')+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 };
 form.onchange=()=>{
   preview.replaceChildren();
   if(pending.open)reloadPending().catch(error=>message(error.message,true));
 };
 pending.ontoggle=()=>{if(pending.open)reloadPending().catch(error=>message(error.message,true));};
 bind(form,async data=>{
   const file=form.elements.arquivo.files[0];
   const rows=mapImportRows(await readExcelRows(file),data.tipo);
   if(!rows.length||rows.length>1000)throw new Error('A planilha precisa ter de 1 a 1.000 linhas de dados.');
   preview.innerHTML='<form class="card"><h2>Confirmar importação</h2><p>'+rows.length+' linhas encontradas. Primeiras linhas:</p><ul>'+rows.slice(0,5).map(row=>'<li>'+esc([row.unidade,row.nome,row.papel].filter(Boolean).join(' · '))+'</li>').join('')+'</ul><button type="submit" class="primary">Importar '+rows.length+' linhas</button></form>';
   bind(preview.querySelector('form'),async()=>{
     const result=await rest('rpc/importar_cadastros','POST',{c:data.condominio,tipo:data.tipo,linhas:rows});
     preview.innerHTML='<section class="card"><h2>Importação concluída</h2><p>'+ (data.tipo==='unidades'?esc(result.unidades)+' unidades novas cadastradas.':esc(result.vinculos)+' vínculos de contas confirmadas e '+esc(result.pendentes)+' vínculos aguardando cadastro ou confirmação.')+'</p></section>';
     if(pending.open)await reloadPending();
   });
 });
}
async function renderAdmin(){
 heading('Unidades e vínculos','Cadastre os lofts e vincule contas já criadas. Um loft pode ter um proprietário ativo e vários administradores. Para adicionar mais um administrador, salve um vínculo por e-mail.');
 renderSettingsMenu();
 const condos=(await rest('condominios?select=id,nome&order=nome')).filter(c=>allowed('gerir_vinculos',c.id));
 main.insertAdjacentHTML('beforeend','<form class="card" id="unit"><h2>Cadastrar unidade</h2><div class="grid">'+select('condominio','Condomínio',condos.map(c=>[c.id,c.nome]))+field('nome','Unidade')+'</div><div class="actions"><button class="primary" type="submit">Cadastrar</button></div></form><form class="card" id="link"><h2>Vínculo com a unidade</h2><div class="grid">'+select('unidade','Loft',units.filter(u=>allowed('gerir_vinculos',u.condominios?.id)).map(u=>[u.id,u.nome]))+field('email','E-mail da conta','email')+select('papel','Papel',[['proprietario','Proprietário'],['administrador','Administrador']])+select('acao','Ação',[['vincular','Liberar vínculo'],['encerrar','Encerrar vínculo']])+'</div><div class="actions"><button class="primary" type="submit">Salvar vínculo</button></div></form>');
 bind(document.querySelector('#unit'),async data=>{await rest('unidades','POST',data);await start();message('Unidade cadastrada.');});
 bind(document.querySelector('#link'),async data=>{await rest('rpc/vincular','POST',{unidade_id:data.unidade,email_pessoa:data.email,funcao:data.papel,encerrar:data.acao==='encerrar'});await start();message('Vínculo atualizado.');});
 await renderVinculosList();
}
async function renderVehicles(){
 heading('Veículos','Consulte os veículos informados na autorização ou no check-in.');
 const records=[];
 const pageSize=200;
 for(let offset=0;;offset+=pageSize){
   const reservations=await rest('autorizacoes?select=id,condominio,numero_reserva,criado,dados,emissor,veiculos(id,dados,criado,origem)&order=criado.desc,id.desc&limit='+pageSize+'&offset='+offset);
   for(const reservation of reservations){
     if(!allowed('ver_envios',reservation.condominio))continue;
     const base={autorizacao:reservation.id,reserva:String(reservation.numero_reserva).padStart(3,'0'),loft:reservation.emissor.unidade};
     for(const vehicle of reservation.veiculos){
       records.push({...base,dados:vehicle.dados,criado:vehicle.criado,origem:vehicle.origem==='autorizacao'?'Autorização':'Check-in'});
     }
   }
   if(reservations.length<pageSize)break;
 }
 records.sort((a,b)=>Date.parse(b.criado)-Date.parse(a.criado));
 main.insertAdjacentHTML('beforeend','<section class="card"><div class="grid">'+field('busca_veiculo','Buscar por placa, loft ou reserva','search',false)+'</div><div class="table-wrap"><table><thead><tr><th>Registrado em</th><th>ID - Autorização/Reserva</th><th>Loft</th><th>Placa</th><th>Tipo</th><th>Marca</th><th>Modelo</th><th>Cor</th><th>Origem</th></tr></thead><tbody id="vehicle-register"></tbody></table></div></section>');
 const search=main.querySelector('[name="busca_veiculo"]');
 const body=main.querySelector('#vehicle-register');
 const normalize=value=>String(value??'').toLocaleLowerCase('pt-BR').replace(/[^\p{L}\p{N}]/gu,'');
 function updateRows(){
   const query=normalize(search.value);
   body.innerHTML=records.filter(record=>[record.reserva,record.loft,record.dados.placa].some(value=>normalize(value).includes(query))).map(record=>{
     const d=record.dados;
     const link=new URL(location.href);
     link.searchParams.set('autorizacao',record.autorizacao);
     return '<tr><td>'+esc(sentAt.format(new Date(record.criado)))+'</td><td><a class="authorization-link" data-authorization="'+esc(record.autorizacao)+'" href="'+esc(link.href)+'">'+esc(record.reserva)+'</a></td>'+[record.loft,d.placa,d.tipo,d.marca,d.modelo,d.cor,record.origem].map(value=>'<td>'+esc(value||'—')+'</td>').join('')+'</tr>';
   }).join('')||'<tr><td colspan="9">Nenhum veículo encontrado.</td></tr>';
 }
 search.oninput=updateRows;
 body.onclick=event=>{
   const link=event.target.closest('[data-authorization]');
   if(!link||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   authorizationFocus=link.dataset.authorization;
   authorizationQuery='';
   view='consulta';
   render().then(()=>main.scrollIntoView({block:'start'})).catch(error=>message(error.message,true));
 };
 updateRows();
}
async function renderResponsaveis(){
 heading('Proprietários e administradores','Consulte os dados cadastrais e os vínculos com os lofts.');
 const people=await rest('perfis?select=id,nome,cpf,rg,endereco,email,telefone,vinculos(papel,fim,unidades(nome,condominios(nome)))&order=nome');
 const responsible=people.filter(person=>person.vinculos.length);
 main.insertAdjacentHTML('beforeend','<section class="card"><div class="grid">'+field('busca','Buscar por nome, e-mail ou loft','search',false)+select('perfil','Perfil',[['todos','Todos'],['proprietario','Proprietários'],['administrador','Administradores de loft']])+'</div><div class="table-wrap"><table><thead><tr><th>Nome</th><th>CPF</th><th>RG</th><th>Endereço</th><th>E-mail</th><th>Telefone/WhatsApp</th><th>Vínculos</th><th>Ações</th></tr></thead><tbody id="responsaveis-rows"></tbody></table></div></section><div id="responsavel-editor"></div>');
 const search=main.querySelector('[name="busca"]');
 const filter=main.querySelector('[name="perfil"]');
 const editor=main.querySelector('#responsavel-editor');
 const tbody=main.querySelector('#responsaveis-rows');
 filter.value='todos';
 function renderRows(){
   const term=search.value.trim().toLocaleLowerCase('pt-BR');
   const matches=responsible.map((person,index)=>({person,index})).filter(({person})=>{
     const matchingLinks=person.vinculos.filter(link=>filter.value==='todos' || link.papel===filter.value);
     return matchingLinks.length && [person.nome,person.email,...matchingLinks.map(link=>link.unidades?.nome)].some(value=>String(value??'').toLocaleLowerCase('pt-BR').includes(term));
   });
   tbody.innerHTML=matches.map(({person,index})=>{
     const links=person.vinculos.map(link=>{
       const role=link.papel==='proprietario'?'Proprietário':'Administrador';
       return [link.unidades?.condominios?.nome,link.unidades?.nome,role,link.fim?'Encerrado':'Ativo'].filter(Boolean).join(' · ');
     });
     return '<tr>'+[person.nome,person.cpf,person.rg,person.endereco,person.email,person.telefone].map(value=>'<td>'+esc(value || 'Não informado')+'</td>').join('')+'<td>'+links.map(link=>'<div>'+esc(link)+'</div>').join('')+'</td><td><button type="button" data-responsavel="'+index+'">Editar cadastro</button></td></tr>';
   }).join('') || '<tr><td colspan="8">Nenhum cadastro encontrado.</td></tr>';
 }
 tbody.onclick=event=>{
   const button=event.target.closest('[data-responsavel]');
   if(!button)return;
   const person=responsible[Number(button.dataset.responsavel)];
   editor.innerHTML='<form class="card"><h2>Editar cadastro</h2><p>E-mail da conta: '+esc(person.email)+'</p><div class="grid">'+field('nome','Nome completo')+field('cpf','CPF')+field('rg','RG','text',false)+field('endereco','Endereço completo','text',false)+field('telefone','Telefone/WhatsApp','tel',false)+'</div><div class="actions"><button type="submit" class="primary">Salvar cadastro</button><button type="button" id="cancel-person">Cancelar</button></div></form>';
   const form=editor.querySelector('form');
   for(const name of ['nome','cpf','rg','endereco','telefone'])form.elements[name].value=person[name] || '';
   editor.querySelector('#cancel-person').onclick=()=>{editor.innerHTML='';};
   editor.scrollIntoView({block:'nearest'});
   bind(form,async data=>{
      const cpf=data.cpf.replace(/\D/g,'');
      if(!data.nome.trim() || !/^\d{11}$/.test(cpf) || /^(\d)\1+$/.test(cpf))throw new Error('Confira o nome e o CPF.');
      const [saved]=await rest('perfis?id=eq.'+encodeURIComponent(person.id),'PATCH',{nome:data.nome.trim(),cpf,rg:data.rg.trim()||null,endereco:data.endereco.trim()||null,telefone:data.telefone.trim()||null});
      if(!saved)throw new Error('Não foi possível salvar o cadastro.');
      Object.assign(person,saved);
      editor.innerHTML='';
      renderRows();
      message('Cadastro atualizado.');
   });
 };
 search.oninput=renderRows;
 filter.onchange=renderRows;
 renderRows();
}
const defaultMessageTemplate={"subject":"{{unidade}} - {{hospede}}  - Data de entrada_ {{entrada}} Até {{saida}}","body":"Olá,\n\nSegue em anexo o PDF com a Autorização de Acesso e Termo de Responsabilidade referente à locação do {{unidade}}.\n\nSTATUS: {{status}}\n\nFORMULÁRIO ENVIADO POR:\n- Perfil: {{perfil}}\n- Nome: {{solicitante}}\n- CPF: {{cpf}}\n\nDados do hóspede:\n- Nome do hóspede: {{hospede}}\n- Data de Entrada: {{entrada}}\n- Horário do Check-in: {{checkin}}\n- Data de Saída: {{saida}}\n- Horário de Check-out: {{checkout}}\n\nAtenciosamente,\n\nRecepção - {{condominio}}"};
const messageVariables=['unidade','hospede','entrada','saida','checkin','checkout','status','perfil','solicitante','cpf','condominio','reserva'];

async function renderMessageTemplates(){
 heading('Modelos de mensagem','Confira o título padrão e personalize o texto usado no e-mail e no cartão do Trello.');
 renderSettingsMenu();
 const condominiums=await managedCondos();
 const stored=(await Promise.all(condominiums.map(async c=>({chave:'modelo_email:'+c.id,valor:await rest('rpc/personalizar_condominio','POST',{c:c.id,tipo:'modelo_email'})})))).filter(item=>item.valor);
 if(!condominiums.length){message('Cadastre um condomínio para configurar a mensagem.');return;}
 const templates=new Map(stored.map(item=>[item.chave,item.valor]));
 main.insertAdjacentHTML('beforeend','<form class="card" id="message-template"><div class="grid">'+select('condominio','Condomínio',condominiums.map(c=>[c.id,c.nome]))+'</div><label>Assunto do e-mail e título do cartão<input name="subject" readonly aria-describedby="fixed-subject"><span id="fixed-subject">O título segue um padrão fixo.</span></label><label>Corpo do e-mail e descrição do cartão<textarea name="body" rows="16" maxlength="10000" required></textarea></label><details><summary>Campos que você pode usar</summary><p>'+messageVariables.map(key=>'<code>{{'+key+'}}</code>').join(' · ')+'</p></details><div class="actions"><button type="submit" class="primary">Salvar modelo</button><button type="button" id="template-default">Usar o modelo original</button></div></form><section class="card"><h2>Prévia com dados fictícios</h2><p id="preview-subject"></p><pre id="preview-body"></pre></section>');
 const form=main.querySelector('#message-template');
 const scope=()=> 'modelo_email:'+form.elements.condominio.value;
 const sample={
   unidade:'LOFT - 208',hospede:'Hóspede de exemplo',entrada:'28/12/2026',saida:'02/01/2027',
   checkin:'13:00',checkout:'11:00',status:'Recebida',perfil:'Administrador(a)',solicitante:'Responsável de exemplo',
   cpf:'000.000.000-00',reserva:'001'
 };
 function preview(){
   const condo=condominiums.find(c=>c.id===form.elements.condominio.value);
   const values={...sample,condominio:condo?.nome==='Loft da Prainha'?'Condomínio Edifício Loft da Prainha de Arraial do Cabo':condo?.nome||'Condomínio de exemplo'};
   const interpolate=value=>value.replace(/{{\s*(\w+)\s*}}/g,(match,key)=>values[key]??match);
   main.querySelector('#preview-subject').textContent=interpolate(defaultMessageTemplate.subject.replace('{{entrada}}',sample.entrada.replaceAll('/','_')).replace('{{saida}}',sample.saida.replaceAll('/','_')));
   main.querySelector('#preview-body').textContent=interpolate(form.elements.body.value);
 }
 function populate(template){
   form.elements.subject.value=defaultMessageTemplate.subject;
   form.elements.body.value=template.body;
   preview();
 }
 form.elements.condominio.value=condominiums[0].id;
 form.elements.condominio.onchange=()=>populate(templates.get(scope())||defaultMessageTemplate);
 form.oninput=preview;
 main.querySelector('#template-default').onclick=()=>populate(defaultMessageTemplate);
 populate(templates.get(scope())||defaultMessageTemplate);
 bind(form,async data=>{
   const chave=scope();
   const valor={body:data.body.trim()};
   if(!valor.body)throw new Error('Preencha o corpo da mensagem.');
   const unknown=[...new Set([...Object.values(valor).join('\n').matchAll(/{{\s*(\w+)\s*}}/g)].map(match=>match[1]).filter(key=>!messageVariables.includes(key)))];
   if(unknown.length)throw new Error('Campos desconhecidos: '+unknown.join(', '));
   await rest('rpc/personalizar_condominio','POST',{c:data.condominio,tipo:'modelo_email',valor_config:valor});
   templates.set(chave,valor);
   message('Modelo de mensagem salvo.');
 });
}
async function renderEmailSettings(){
 heading('Envio de e-mail','Configure a conta Google que envia as autorizações.');
 renderSettingsMenu();
 const [rows,status]=await Promise.all([
   rest('configuracoes_sistema?select=valor&chave=eq.envio_google'),
   api('/functions/v1/emitir-pdf','POST',{action:'email_status'}).catch(()=>null)
 ]);
 const current=rows[0]?.valor||{};
 main.insertAdjacentHTML('beforeend','<section class="card"><h2>Credenciais do Google</h2><p id="gmail-status"></p><p>Cadastre o ID do cliente OAuth, o segredo do cliente e o token de atualização nos segredos do Supabase. Use o escopo <code>gmail.send</code>.</p><div class="actions"><a href="https://supabase.com/dashboard/project/jjcaludmpfoztlexmtbt/functions/secrets" target="_blank" rel="noopener">Abrir segredos no Supabase</a></div></section><form id="email-settings" class="card"><h2>Configuração de envio</h2><div class="grid">'+select('mode','Modo de envio',[['off','Desativado'],['test','Teste com envio restrito'],['production','Produção']])+field('sender','E-mail da conta Google remetente','email',false)+field('testTo','E-mail que recebe os testes','email',false)+'</div><p id="email-mode-note"></p><div class="actions"><button type="submit" class="primary">Salvar configuração</button></div></form>');
 const statusText=main.querySelector('#gmail-status');
 const secrets=['GMAIL_CLIENT_ID','GMAIL_CLIENT_SECRET','GMAIL_REFRESH_TOKEN'];
 statusText.textContent=!status?'Não foi possível verificar os segredos agora. Cadastre GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET e GMAIL_REFRESH_TOKEN.':status.missing?.length?'Faltam os segredos '+status.missing.join(', ')+'.':'Os três segredos OAuth estão cadastrados. O primeiro envio de teste confirma se a conta está autorizada.';
 const form=main.querySelector('#email-settings');
 form.elements.mode.value=current.mode||'off';
 form.elements.sender.value=current.sender||'';
 form.elements.testTo.value=current.testTo||'';
 function updateEmailMode(){
   const mode=form.elements.mode.value;
   form.elements.sender.required=mode!=='off';
   form.elements.testTo.required=mode==='test';
   form.elements.testTo.closest('label').hidden=mode!=='test';
   main.querySelector('#email-mode-note').textContent={
     off:'Os envios ficam pausados.',
     test:'Somente a caixa de teste recebe o PDF da autorização selecionada, inclusive ao selecionar Trello.',
     production:'As autorizações reais serão encaminhadas aos responsáveis, à recepção e ao Trello conforme os destinos configurados.'
   }[mode];
 }
 form.elements.mode.onchange=updateEmailMode;
 updateEmailMode();
 bind(form,async data=>{
   const valor={mode:data.mode,sender:data.sender.trim(),testTo:data.testTo.trim()};
   const resource='configuracoes_sistema?chave=eq.envio_google';
   if(rows.length)await rest(resource,'PATCH',{valor});
   else await rest('configuracoes_sistema','POST',{chave:'envio_google',valor});
   await renderEmailSettings();
   message('Configuração de e-mail salva.');
 });
}
function profileStorageHeaders(){
 return {apikey:key,Authorization:'Bearer '+session.access_token};
}
async function showCoverImage(image,condoId,asset='capa'){
 const requested=String(condoId||'');
 image.dataset.cover=requested;
 image.hidden=true;
 if(!requested)return;
 try{
   const url=project+'/storage/v1/object/authenticated/capas-formulario/'+encodeURIComponent(requested)+'/'+asset;
   const response=await fetch(url,{headers:profileStorageHeaders(),cache:'no-store'});
   if(!response.ok)return;
   const blob=await response.blob();
   if(!image.isConnected || image.dataset.cover!==requested)return;
   const localUrl=URL.createObjectURL(blob);
   image.onload=image.onerror=()=>URL.revokeObjectURL(localUrl);
   image.src=localUrl;
   image.hidden=false;
 }catch{}
}
async function renderCoverSettings(){
 heading('Identidade do condomínio','Configure a capa do formulário e a marca exibida no link do condomínio.');
 renderSettingsMenu();
 const condos=await managedCondos('id,nome,slug,capa_formulario_ativa,capa_publica_ativa,logo_publica_ativa');
 if(!condos.length){message('Cadastre um condomínio para configurar a capa.');return;}
 main.insertAdjacentHTML('beforeend','<form id="cover-settings" class="card"><h2>Imagem do condomínio</h2><div class="grid">'+select('condominio','Condomínio',condos.map(c=>[c.id,c.nome]))+'</div><img id="cover-preview" class="authorization-cover" alt="Prévia da capa do formulário" hidden><label>Foto de capa<input type="file" name="imagem" accept="image/jpeg,image/png,image/webp"><small>JPG, PNG ou WebP, até 5 MB.</small></label><label class="inline"><input type="checkbox" name="ativa"> Exibir capa no formulário</label><label class="inline"><input type="checkbox" name="capa_publica"> Exibir a capa também na página inicial do condomínio</label><img id="logo-preview" class="branding-logo-preview" alt="Prévia da logo" hidden><label>Logo do condomínio<input type="file" name="logo" accept="image/jpeg,image/png,image/webp"></label><label class="inline"><input type="checkbox" name="logo_publica"> Exibir a logo na página inicial do condomínio</label><h2>Endereço personalizado</h2><label>Nome no endereço<input name="slug" maxlength="64" placeholder="loft-da-prainha" autocomplete="off"></label><p>Use letras, números e hífens.</p><p>Link atual: <a id="condo-landing-link" target="_blank" rel="noopener"></a></p><button type="button" id="copy-condo-link">Copiar link</button><div class="actions"><button type="submit" class="primary">Salvar identidade</button></div></form>');
 const form=main.querySelector('#cover-settings');
 const image=form.querySelector('#cover-preview');
 function loadCover(){
   const condo=condos.find(c=>c.id===form.elements.condominio.value);
   form.elements.imagem.value='';
   form.elements.ativa.checked=Boolean(condo?.capa_formulario_ativa);
   form.elements.logo.value='';
   form.elements.capa_publica.checked=Boolean(condo?.capa_publica_ativa);
   form.elements.logo_publica.checked=Boolean(condo?.logo_publica_ativa);
   form.elements.slug.value=condo?.slug||'';
   const publicLink=condoLandingUrl(condo);
   const link=form.querySelector('#condo-landing-link');
   link.href=publicLink.href;
   link.textContent=publicLink.href;
   showCoverImage(image,condo?.id);
   showCoverImage(form.querySelector('#logo-preview'),condo?.id,'logo');
 }
 form.elements.condominio.value=condos[0].id;
 form.elements.condominio.onchange=loadCover;
 form.querySelector('#copy-condo-link').onclick=async()=>{
   try{await navigator.clipboard.writeText(form.querySelector('#condo-landing-link').href);message('Link copiado.');}
   catch{message('Abra o link atual e copie o endereço do navegador.',true);}
 };
 loadCover();
 bind(form,async data=>{
   const condo=condos.find(c=>c.id===data.condominio);
   if(!condo)throw new Error('Selecione o condomínio.');
   for(const [fieldName,asset] of [['imagem','capa'],['logo','logo']]){
     const file=form.elements[fieldName].files[0];
     if(!file)continue;
     if(!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>5242880)throw new Error('Selecione uma imagem JPG, PNG ou WebP de até 5 MB.');
     const upload=await fetch(project+'/storage/v1/object/capas-formulario/'+encodeURIComponent(condo.id)+'/'+asset,{
       method:'POST',headers:{...profileStorageHeaders(),'Content-Type':file.type,'x-upsert':'true'},body:file
     });
     if(!upload.ok)throw new Error('Não foi possível salvar a imagem.');
   }
   const saved=await rest('rpc/personalizar_condominio','POST',{c:condo.id,tipo:'identidade',valor_config:{slug:data.slug.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,'-'),capa_formulario_ativa:form.elements.ativa.checked,capa_publica_ativa:form.elements.capa_publica.checked,logo_publica_ativa:form.elements.logo_publica.checked}});
   if(!saved)throw new Error('Não foi possível atualizar a configuração da capa.');
   Object.assign(condo,saved);
   loadCover();
   message('Identidade e endereço salvos.');
 });
 main.insertAdjacentHTML('beforeend', `<form id="authorization-template" class="card">
   <h2>Modelo do PDF de autorização</h2>
   <p>O modelo vale para o condomínio selecionado acima e é aplicado às próximas emissões.</p>
   <p id="template-status" role="status"></p>
   <label>Documento base em PDF<input type="file" name="modelo" accept=".pdf,application/pdf" required></label>
   <details><summary>Como preparar o PDF</summary>
     <p>Em um editor de formulários PDF, adicione os campos de texto <code>unidade</code>, <code>hospede</code>, <code>entrada</code> e <code>saida</code>. Tamanho máximo de 5 MB.</p>
     <p>Campos opcionais: <code>condominio, checkin, checkout, documento, tipo_documento, cpf_hospede, endereco, telefone, nacionalidade, emissor, cpf_emissor, perfil, proprietario, cpf_proprietario, rg_proprietario, endereco_proprietario, acompanhantes, aceite</code>.</p>
   </details>
   <div class="actions"><button type="submit" class="primary">Salvar modelo</button><button type="button" id="remove-template" hidden>Voltar ao modelo padrão</button></div>
 </form>`);
 const templateForm=main.querySelector('#authorization-template');
 const status=templateForm.querySelector('#template-status');
 const remove=templateForm.querySelector('#remove-template');
 const templateRequest=(action,condominio,modelo)=>api('/functions/v1/emitir-pdf','POST',{action,condominio,modelo});
 function showTemplateStatus(configured){
   status.textContent=configured?'Modelo personalizado ativo.':'Modelo padrão ativo.';
   remove.hidden=!configured;
 }
 async function refreshTemplate(){
   const condo=form.elements.condominio.value;
   templateForm.elements.modelo.value='';
   status.textContent='Consultando modelo…';
   remove.hidden=true;
   try{
     const result=await templateRequest('template_status',condo);
     if(form.elements.condominio.value===condo)showTemplateStatus(result.configured);
   }catch(error){
     if(form.elements.condominio.value===condo)status.textContent=error.message;
   }
 }
 form.elements.condominio.addEventListener('change',refreshTemplate);
 void refreshTemplate();
 bind(templateForm,async ({modelo})=>{
   const condo=form.elements.condominio.value;
   if(!modelo?.size || modelo.size>5242880)throw new Error('Selecione um PDF de até 5 MB.');
   const encoded=await new Promise((resolve,reject)=>{
     const reader=new FileReader();
     reader.onload=()=>resolve(reader.result.split(',')[1]);
     reader.onerror=()=>reject(new Error('Não foi possível ler o PDF.'));
     reader.readAsDataURL(modelo);
   });
   await templateRequest('template_save',condo,encoded);
   if(form.elements.condominio.value===condo)await refreshTemplate();
   message('Modelo de autorização salvo.');
 });
 remove.onclick=async()=>{
   const condo=form.elements.condominio.value;
   if(!confirm('Voltar ao modelo padrão nas próximas emissões deste condomínio?'))return;
   remove.disabled=true;
   try{
     await templateRequest('template_remove',condo);
     if(form.elements.condominio.value===condo)await refreshTemplate();
     message('Modelo padrão restaurado.');
   }catch(error){message(error.message,true);}
   finally{remove.disabled=false;}
 };
}
async function renderGarageTemplates(){
 heading('Mensagem da garagem','Configure o texto e o título enviados ao quadro Trello garagem.');
 renderSettingsMenu();
 const condominiums=await managedCondos();
 const stored=(await Promise.all(condominiums.map(async c=>({chave:'modelo_garagem:'+c.id,valor:await rest('rpc/personalizar_condominio','POST',{c:c.id,tipo:'modelo_garagem'})})))).filter(item=>item.valor);
 if(!condominiums.length){message('Cadastre um condomínio para configurar a mensagem.');return;}
 const records=new Map(stored.map(item=>[item.chave,item.valor]));
 const defaults={subject:'{{unidade}} - Garagem - {{placa}} - Reserva {{reserva}}',body:'Olá,\n\nSegue em anexo o registro do veículo para a garagem.\n\nUnidade: {{unidade}}\nAutorização: {{reserva}}\nTipo: {{tipo}}\nPlaca: {{placa}}\nMarca: {{marca}}\nModelo: {{modelo}}\nCor: {{cor}}'};
 const sample={unidade:'Loft 101',reserva:'001',tipo:'Carro',placa:'ABC1D23',marca:'Fiat',modelo:'Argo',cor:'Prata',origem:'Autorização'};
 main.insertAdjacentHTML('beforeend','<form id="garage-template" class="card"><div class="grid">'+select('condominio','Condomínio',condominiums.map(c=>[c.id,c.nome]))+'</div><label>Título do cartão<input name="subject" maxlength="200" required></label><label>Mensagem da garagem<textarea name="body" rows="10" maxlength="5000" required></textarea></label><details><summary>Campos disponíveis</summary><p>'+Object.keys(sample).map(k=>'<code>{{'+k+'}}</code>').join(' · ')+'</p></details><div class="actions"><button class="primary" type="submit">Salvar mensagem</button></div></form><section class="card"><h2>Prévia com dados fictícios</h2><p id="preview-subject"></p><pre id="preview-body"></pre></section>');
 const form=main.querySelector('#garage-template');
 const key=()=> 'modelo_garagem:'+form.elements.condominio.value;
 function preview(){
   function fill(value){return value.replace(/{{\s*(\w+)\s*}}/g,(match,name)=>Object.hasOwn(sample,name)?sample[name]:match);}
   main.querySelector('#preview-subject').textContent=fill(form.elements.subject.value);
   main.querySelector('#preview-body').textContent=fill(form.elements.body.value);
 }
 function load(){
   const current=records.get(key())||defaults;
   form.elements.subject.value=current.subject;
   form.elements.body.value=current.body;
   preview();
 }
 form.elements.condominio.value=condominiums[0].id;
 form.elements.condominio.onchange=load;
 form.oninput=preview;
 load();
 bind(form,async data=>{
   const chave=key();
   const valor={subject:data.subject.trim(),body:data.body.trim()};
   if(!valor.subject||!valor.body)throw new Error('Preencha o título e a mensagem.');
   const unknown=[...Object.values(valor).join('\n').matchAll(/{{\s*(\w+)\s*}}/g)].map(match=>match[1]).filter(name=>!Object.hasOwn(sample,name));
   if(unknown.length)throw new Error('Campos desconhecidos: '+[...new Set(unknown)].join(', '));
   await rest('rpc/personalizar_condominio','POST',{c:data.condominio,tipo:'modelo_garagem',valor_config:valor});
   records.set(chave,valor);
   message('Mensagem da garagem salva.');
 });
}
function canManageCondo(id){
 return adminGeral || roles.some(role=>role.papel==='gerencia'&&(!id||role.condominio===id));
}
async function managedCondos(query='id,nome'){
 const condos=await rest('condominios?select='+query+'&order=nome');
 return condos.filter(condo=>canManageCondo(condo.id));
}
function settingsItems(){
 const items=[];
 if(adminGeral&&!activeCondo)items.push(['configuracoes','Geral']);
 if(canManageCondo())items.push(['usuarios','Usuários e acessos'],['modelos','Modelos de mensagem'],['garagem','Mensagem da garagem'],['capa','Identidade do condomínio']);
 if(allowed('gerir_vinculos'))items.push(['cadastro','Unidades e vínculos'],['importacao','Importar planilha']);
 if(adminGeral&&!activeCondo)items.push(['permissoes','Permissões por perfil'],['email','Envio de e-mail']);
 return items;
}
async function renderDashboard(){
 heading('Visão geral','Acompanhe as autorizações e o movimento previsto para hoje.');
 const condos=await rest('condominios?select=id,nome&order=nome');
 const date=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const section=document.createElement('section');
 section.className='dashboard';
 section.innerHTML='<form id="summary-filter" class="card"><h2>Período das autorizações recebidas</h2><div class="grid">'+field('inicio','De','date')+field('fim','Até','date')+(condos.length>1?select('condominio','Condomínio',[['todos','Todos os condomínios'],...condos.map(c=>[c.id,c.nome])]):'')+'</div><div class="actions"><button type="submit" class="primary">Aplicar filtro</button></div></form><div id="summary-results" class="summary-grid" aria-live="polite"></div>';
 main.append(section);
 const form=section.querySelector('form');
 form.elements.inicio.value=date;
 form.elements.fim.value=date;
 if(form.elements.condominio)form.elements.condominio.value='todos';
 const list=section.querySelector('#summary-results');
 async function load(data){
   if(data.inicio>data.fim)throw new Error('A data inicial deve ser anterior ou igual à final.');
   const result=await rest('rpc/resumo_operacao','POST',{periodo_inicio:data.inicio,periodo_fim:data.fim,c:activeCondo||(form.elements.condominio&&data.condominio!=='todos'?data.condominio:null)});
   const today=date.split('-').reverse().join('/');
   const metric=(key,label)=>'<div><strong>'+esc(Number(result[key]||0).toLocaleString('pt-BR'))+'</strong><span>'+label+'</span></div>';
   list.innerHTML='<article class="card summary-card"><h2>Autorizações recebidas</h2><div class="summary-metrics">'+metric('recebidas_hoje','Recebidas hoje')+metric('recebidas_periodo','Recebidas no período')+'</div></article><article class="card summary-card"><h2>Movimento de hoje</h2><p>'+esc(today)+' · horário de Brasília</p><div class="summary-metrics">'+metric('checkins','Check-ins previstos')+metric('checkouts','Check-outs previstos')+metric('veiculos','Veículos nas chegadas')+'</div></article>';
 }
 bind(form,load);
 await load({inicio:date,fim:date,condominio:'todos'});
}
function renderSettingsMenu(){
 const items=settingsItems();
 main.insertAdjacentHTML('beforeend','<nav class="settings-menu" aria-label="Configurações">'+items.map(([id,label])=>'<button type="button" data-setting="'+id+'" '+(id===view?'class="active" aria-current="page"':'')+'>'+label+'</button>').join('')+'</nav>');
 main.querySelectorAll('[data-setting]').forEach(button=>button.onclick=async()=>{
   view=button.dataset.setting;
   await render().catch(error=>message(error.message,true));
 });
}
async function renderReceptionManagement(){
 const condos=await managedCondos('id,nome,slug');
 if(!condos.length)return;
 const section=document.createElement('section');
 section.className='card';
 section.innerHTML='<h2>Criar ou vincular conta do condomínio</h2><p>Para uma conta nova, informe o nome completo. A pessoa recebe um convite para definir a senha.</p><form id="reception-form"><div class="grid">'+select('condominio','Condomínio',condos.map(c=>[c.id,c.nome]))+select('nivel','Perfil',[['recepcao','Recepção'],['gerencia','Gerência do condomínio'],['padrao','Acesso padrão']])+field('email','E-mail','email')+field('nome','Nome completo (para novo convite)','text',false)+'<fieldset class="authorization-step wide" id="invite-unit-fields"><div class="grid">'+field('cpf','CPF (para novo convite)','text',false)+select('unidade','Unidade',[])+select('papel','Vínculo',[['proprietario','Proprietário'],['administrador','Administrador da unidade']])+'</div></fieldset></div><div class="actions"><button type="submit" class="primary">Criar ou vincular conta</button><button type="button" id="copy-signup">Copiar link de cadastro</button></div><label id="signup-share-fallback" hidden>Link de cadastro<input readonly></label></form><h2>Equipe de recepção</h2><div class="reception-list"></div>';
 main.append(section);
 const form=section.querySelector('form');
 const picker=form.elements.condominio;
 const list=section.querySelector('.reception-list');
 picker.value=condos[0].id;
 form.elements.nivel.value='recepcao';
 const unitFields=form.querySelector('#invite-unit-fields');
 function updateFields(){
   const standard=form.elements.nivel.value==='padrao';
   unitFields.hidden=!standard;
   unitFields.disabled=!standard;
   form.elements.unidade.replaceChildren(new Option('Selecione',''),...units.filter(u=>u.condominios?.id===picker.value).map(u=>new Option(u.nome,u.id)));
 }
 form.elements.nivel.onchange=updateFields;
 form.querySelector('#copy-signup').onclick=async()=>{
   if(!picker.value){message('Selecione o condomínio.',true);return;}
   const url=condoLandingUrl(condos.find(c=>c.id===picker.value));
   url.searchParams.set('cadastro','1');
   try{
     await navigator.clipboard.writeText(url.href);
     message('Link de cadastro copiado.');
   }catch{
     const fallback=form.querySelector('#signup-share-fallback');
     fallback.hidden=false;
     fallback.querySelector('input').value=url.href;
     fallback.querySelector('input').select();
   }
 };
 updateFields();
 async function load(){
   const selected=picker.value;
   if(!selected){list.replaceChildren();return;}
   const rows=await rest('rpc/listar_recepcao','POST',{c:selected});
   if(!list.isConnected||picker.value!==selected)return;
   list.innerHTML=rows.length?rows.map(person=>'<div class="person-links"><strong>'+esc(person.nome||person.email)+'</strong><p>'+esc(person.email)+' · '+(person.ativo?'Ativo':'Bloqueado')+'</p><div class="actions"><button type="button" data-email="'+esc(person.email)+'" data-reception="'+(person.ativo?'bloquear':'reativar')+'">'+(person.ativo?'Bloquear acesso':'Reativar acesso')+'</button><button type="button" data-email="'+esc(person.email)+'" data-reception="remover">Remover da recepção</button></div></div>').join(''):'<p>Nenhuma pessoa cadastrada na recepção.</p>';
 }
 picker.onchange=()=>{updateFields();load().catch(error=>message(error.message,true));};
 list.onclick=async event=>{
   const button=event.target.closest('[data-reception]');
   if(!button)return;
   const action=button.dataset.reception;
   if(action==='remover'&&!window.confirm('Remover o acesso desta pessoa à recepção deste condomínio?'))return;
   button.disabled=true;
   try{
     await rest('rpc/gerir_recepcao','POST',{c:picker.value,alvo_email:button.dataset.email,acao:action});
     await load();
     message('Acesso à recepção atualizado.');
   }catch(error){message(error.message,true);button.disabled=false;}
 };
 bind(form,async data=>{
   const result=await api('/functions/v1/convidar-usuario','POST',{action:'conta_condominio',...data});
   form.elements.email.value='';
   form.elements.nome.value='';
   await load();
   form.elements.cpf.value='';
   message(result.invited?'Convite enviado com o perfil selecionado.':'Conta vinculada ao condomínio.');
 });
 await load();
}
async function renderUsers(){
 heading('Usuários e acessos','Convide novos usuários e ajuste os perfis de acesso.');
 renderSettingsMenu();
 if(!adminGeral||activeCondo){await renderReceptionManagement();return;}
 const [people, condos]=await Promise.all([rest('rpc/listar_usuarios_admin','POST',{}),rest('condominios?select=id,nome&order=nome')]);
 const condosById=new Map(condos.map(c=>[c.id,c.nome]));
 main.insertAdjacentHTML('beforeend','<form id="invite" class="card"><h2>Criar usuário por convite</h2><div class="grid">'+field('nome','Nome completo')+field('email','E-mail','email')+field('cpf','CPF')+'</div><div class="actions"><button type="submit" class="primary">Enviar convite</button></div></form>');
 main.insertAdjacentHTML('beforeend','<form id="access" class="card"><h2>Definir perfil</h2><div class="grid">'+select('alvo','Usuário',people.map(p=>[p.id,p.nome+' · '+p.email]))+select('nivel','Nível de acesso',[['gerencia','Gerência do condomínio'],['recepcao','Recepção'],['admin_geral','Administrador geral'],['remover_equipe','Remover perfil do condomínio'],['remover_admin','Remover administração geral']])+select('condominio','Condomínio',condos.map(c=>[c.id,c.nome]))+'</div><p>Proprietários e administradores de loft recebem acesso em Unidades e vínculos.</p><div class="actions"><button type="submit" class="primary">Salvar perfil</button></div></form>');
 const access=document.querySelector('#access');
 function updateCondo(){
   const needsCondo=['gerencia','recepcao','remover_equipe'].includes(access.elements.nivel.value);
   access.elements.condominio.required=needsCondo;
   access.elements.condominio.disabled=!needsCondo;
   access.elements.condominio.closest('label').hidden=!needsCondo;
 }
 access.elements.nivel.onchange=updateCondo;
 updateCondo();
 main.insertAdjacentHTML('beforeend','<div class="card table-wrap"><table><thead><tr><th>Usuário</th><th>Conta</th><th>Acessos</th></tr></thead><tbody>'+people.map(person=>{
   const profiles=person.equipe.map(e=>(e.papel==='gerencia'?'Gerência':'Recepção')+' · '+(condosById.get(e.condominio)||'Condomínio'));
   if(person.admin_geral)profiles.unshift('Administrador geral');
   return '<tr><td>'+esc(person.nome)+'<br>'+esc(person.email)+'</td><td>'+esc(person.confirmado?'Confirmada':'Aguardando confirmação')+'</td><td>'+esc(profiles.join(' / ')||'Perfil de unidade, se vinculado')+'</td></tr>';
 }).join('')+'</tbody></table></div>');
 bind(document.querySelector('#invite'),async data=>{await api('/functions/v1/convidar-usuario','POST',data);await renderUsers();message('Convite solicitado. O usuário deve seguir as instruções recebidas por e-mail.');});
 bind(access,async data=>{await rest('rpc/definir_acesso_admin','POST',{alvo:data.alvo,nivel:data.nivel,condominio_id:data.condominio||null});await renderUsers();message('Perfil atualizado.');});
 await renderReceptionManagement();
}
async function renderSettings(){
 heading('Configurações do sistema','Gerencie os condomínios e as preferências de integração.');
 renderSettingsMenu();
 const [condos,items]=await Promise.all([rest('condominios?select=id,nome&order=nome'),rest('configuracoes_sistema?select=chave,valor')]);
 main.insertAdjacentHTML('beforeend','<form id="new-condo" class="card"><h2>Cadastrar condomínio</h2><div class="grid">'+field('nome','Nome do condomínio')+'</div><div class="actions"><button class="primary" type="submit">Cadastrar</button></div></form><form id="integration" class="card"><h2>Parâmetros de integração</h2><p>Destinos planejados para o envio. A ativação depende da conexão dos serviços de e-mail e Trello.</p><div class="grid">'+select('condominio','Condomínio',condos.map(c=>[c.id,c.nome]))+field('email_recepecao','E-mail da recepção','email',false)+field('email_trello','E-mail do Trello recepção','email',false)+field('email_trello_garagem','E-mail do Trello garagem','email',false)+'</div><div class="actions"><button class="primary" type="submit">Salvar configurações</button></div></form>');
 const integration=document.querySelector('#integration');
 function loadSettings(){
   const current=items.find(i=>i.chave==='integracao:'+integration.elements.condominio.value)?.valor || {};
   integration.elements.email_recepecao.value=current.email_recepecao || '';
   integration.elements.email_trello.value=current.email_trello || '';
   integration.elements.email_trello_garagem.value=current.email_trello_garagem || '';
 }
 integration.elements.condominio.onchange=loadSettings;
 bind(document.querySelector('#new-condo'),async data=>{await rest('condominios','POST',data);await renderSettings();message('Condomínio cadastrado.');});
 bind(integration,async data=>{
   const chave='integracao:'+data.condominio;
   const valor={email_recepecao:data.email_recepecao,email_trello:data.email_trello,email_trello_garagem:data.email_trello_garagem.trim()};
   if(valor.email_trello_garagem && !valor.email_trello_garagem.toLowerCase().endsWith('@boards.trello.com'))throw new Error('Use o endereço de e-mail do quadro Trello garagem.');
   if(valor.email_trello_garagem && valor.email_trello_garagem.toLowerCase()===valor.email_trello.trim().toLowerCase())throw new Error('Informe quadros diferentes para a recepção e a garagem.');
   if(items.some(i=>i.chave===chave))await rest('configuracoes_sistema?chave=eq.'+encodeURIComponent(chave),'PATCH',{valor});
   else await rest('configuracoes_sistema','POST',{chave,valor});
   await renderSettings();
   message('Configurações salvas.');
 });
 const support=items.find(item=>item.chave==='suporte');
 main.insertAdjacentHTML('beforeend','<form id="support-settings" class="card"><h2>WhatsApp de suporte</h2><p>Informe o número com código do país e DDD.</p>'+field('whatsapp','Número de suporte','tel',false)+'<div class="actions"><button class="primary" type="submit">Salvar contato</button></div></form>');
 const supportForm=main.querySelector('#support-settings');
 supportForm.elements.whatsapp.value=support?.valor?.whatsapp||'';
 bind(supportForm,async data=>{
   const whatsapp=data.whatsapp.replace(/\D/g,'');
   if(data.whatsapp.trim() && !/^[1-9][0-9]{7,14}$/.test(whatsapp))throw new Error('Informe um número com código do país e DDD.');
   const valor={whatsapp};
   if(support)await rest('configuracoes_sistema?chave=eq.suporte','PATCH',{valor});
   else await rest('configuracoes_sistema','POST',{chave:'suporte',valor});
   await renderSettings();
   message('Contato de suporte salvo.');
 });
}
async function renderSupport(){
 heading('Suporte','Fale com nossa equipe pelo WhatsApp.');
 const phone=await rest('rpc/whatsapp_suporte','POST',{});
 const card=document.createElement('section');
 card.className='card';
 if(phone){
   const link=document.createElement('a');
   link.className='whatsapp-support';
   link.href='https://web.whatsapp.com/send?phone='+encodeURIComponent(phone);
   link.target='_blank';
   link.rel='noopener noreferrer';
   link.textContent='Abrir WhatsApp Web';
   card.append(link);
 }else card.innerHTML='<p>O WhatsApp de suporte ainda está sendo configurado.</p>';
 main.append(card);
}
function renderPasswordRecovery(email=''){
 heading('Definir ou recuperar senha','Solicite um link para acessar sua conta do Autorizaê.');
 main.insertAdjacentHTML('beforeend','<form id="password-recovery" class="card login">'+field('email','E-mail','email')+'<div class="actions"><button type="submit" class="primary">Enviar link</button><button type="button" id="back-to-login">Voltar para entrar</button></div></form>');
 const form=document.querySelector('#password-recovery');
 form.elements.email.value=email;
 document.querySelector('#back-to-login').onclick=()=>login();
 bind(form,async data=>{
   const redirect=encodeURIComponent(location.origin+location.pathname);
   await api('/auth/v1/recover?redirect_to='+redirect,'POST',{email:data.email.trim()},null);
   message('Se o e-mail estiver cadastrado, você receberá um link para definir sua senha. Confira também a caixa de spam.');
 });
}
function acceptInvite(){
 const params=new URLSearchParams(location.hash.slice(1));
 if(params.get('error')){
   history.replaceState(null,'',location.pathname+location.search);
   login();
   message('Esse link está inválido ou expirou. Selecione Definir ou recuperar senha para solicitar outro.',true);
   return true;
 }
 if(!['invite','recovery'].includes(params.get('type')) || !params.get('access_token'))return false;
 history.replaceState(null,'',location.pathname+location.search);
 const token=params.get('access_token');
 heading('Defina sua senha','Escolha uma senha para acessar o Autorizaê.');
 main.insertAdjacentHTML('beforeend','<form id="invite-password" class="card login"><div class="grid">'+field('password','Nova senha','password')+field('confirm','Repita a senha','password')+'</div><div class="actions"><button type="submit" class="primary">Salvar senha</button></div></form>');
 bind(document.querySelector('#invite-password'),async data=>{
   if(data.password!==data.confirm)throw new Error('As senhas precisam ser iguais.');
   await api('/auth/v1/user','PUT',{password:data.password},token);
   login();
   message('Senha definida. Entre com seu e-mail e a nova senha.');
 });
 return true;
}
let permissionsByRole={};
let requestedLinks=[];
function allowed(action,condominio){
 return adminGeral || roles.some(role=>(!condominio || role.condominio===condominio) && permissionsByRole[role.papel]?.[action]);
}
async function renderApprovals(){
 heading('Aprovações','Confira os cadastros e decida os vínculos solicitados.');
 const rows=activeCondo?await rest('rpc/listar_aprovacoes_condominio','POST',{c:activeCondo}):await rest('rpc/listar_aprovacoes','POST',{});
 const card=document.createElement('section');
 card.className='card';
 card.innerHTML=rows.length?rows.map((r,i)=>'<details><summary>'+esc(r.nome+' · '+r.condominio+' · '+r.unidade+' · '+(r.papel==='proprietario'?'Proprietário':'Administrador')+' · '+r.estado)+'</summary><p>'+esc([r.email,r.telefone,'CPF: '+r.cpf,'RG: '+(r.rg||'Não informado'),r.endereco].filter(Boolean).join(' · '))+'</p>'+(r.estado==='pendente'?'<div class="actions"><button class="primary" data-decision="aprovar" data-request="'+i+'" '+(r.confirmado?'':'disabled')+'>Aprovar vínculo</button><button data-decision="recusar" data-request="'+i+'">Recusar</button></div>'+(r.confirmado?'':'<p>Aguardando confirmação do e-mail.</p>'):'')+'</details>').join(''):'<p>Nenhuma solicitação de vínculo encontrada.</p>';
 main.append(card);
 card.querySelectorAll('[data-decision]').forEach(button=>button.onclick=async()=>{
   button.disabled=true;
   try{
     await rest('rpc/decidir_vinculo','POST',{solicitacao_id:rows[Number(button.dataset.request)].id,aprovar:button.dataset.decision==='aprovar'});
     await renderApprovals();
     message(button.dataset.decision==='aprovar'?'Solicitação aprovada e vínculo ativo.':'Solicitação recusada.');
   }catch(error){message(error.message,true);button.disabled=false;}
 });
}
async function renderPermissions(){
 heading('Permissões por perfil','Defina os acessos permitidos para cada perfil do Autorizaê.');
 renderSettingsMenu();
 const profiles=[
   {id:'recepcao',name:'Recepção',description:'Acesso à operação do condomínio onde estiver vinculada.',flags:[['ver_envios','Consultar envios, acessar PDF e ver as ações de entrega'],['registrar_veiculo','Registrar veículo no check-in']]},
   {id:'gerencia',name:'Gerência do condomínio',description:'Acesso restrito aos condomínios administrados.',flags:[['ver_envios','Consultar envios, acessar PDF e ver as ações de entrega'],['gerir_vinculos','Aprovar solicitações, cadastrar unidades e gerenciar vínculos'],['registrar_veiculo','Registrar veículo no check-in']]}
 ];
 main.insertAdjacentHTML('beforeend','<section class="card"><h2>Acesso padrão</h2><p>Administradores de unidade consultam os próprios envios. Proprietários também consultam os envios de administradores das suas unidades durante o vínculo ativo.</p></section>');
 main.insertAdjacentHTML('beforeend',profiles.map(profile=>'<form class="card" data-profile="'+profile.id+'"><h2>'+profile.name+'</h2><p>'+profile.description+'</p>'+profile.flags.map(([key,label])=>'<label class="inline"><input type="checkbox" name="'+key+'" '+(permissionsByRole[profile.id]?.[key]?'checked':'')+'> '+label+'</label>').join('')+'<div class="actions"><button type="submit" class="primary">Salvar permissões</button></div></form>').join('')+'<section class="card"><h2>Administrador do sistema</h2><p>Acesso integral às configurações, aos cadastros, às aprovações e às operações.</p></section>');
 profiles.forEach(profile=>{
   const form=main.querySelector('[data-profile="'+profile.id+'"]');
   bind(form,async ()=>{
     const flags=Object.fromEntries(profile.flags.map(([key])=>[key,form.elements[key].checked]));
     if(flags.registrar_veiculo && !flags.ver_envios)throw new Error('Habilite a consulta aos envios para permitir o registro de veículos.');
     const [saved]=await rest('permissoes_perfil?perfil=eq.'+profile.id,'PATCH',flags);
     if(!saved)throw new Error('Permissões não atualizadas.');
     permissionsByRole[profile.id]=saved;
     message('Permissões salvas.');
   });
 });
}
async function renderMyAccount(){
 heading('Minha conta','Atualize seus dados e sua foto de perfil.');
 main.insertAdjacentHTML('beforeend','<div class="actions"><a href="'+condoSignupPath+'">Cadastrar outro condomínio</a></div>');
 const accountId=session.user.id;
 const [person]=await rest('perfis?select=nome,nome_usuario,telefone,email,foto_perfil&id=eq.'+encodeURIComponent(accountId));
 if(!person)throw new Error('Seu cadastro não foi encontrado.');
 const storagePath=project+'/storage/v1/object/fotos-perfil/'+encodeURIComponent(accountId)+'/avatar';
 main.insertAdjacentHTML('beforeend','<form id="my-profile" class="card"><h2>Dados do perfil</h2><div class="account-photo"><img id="account-avatar" alt="Sua foto de perfil" hidden><span id="account-initials" aria-hidden="true"></span><label>Foto de perfil<input name="foto" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="photo-hint"><small id="photo-hint">JPG, PNG ou WebP, até 3 MB.</small></label></div><div class="grid">'+field('nome','Nome completo')+field('nome_usuario','Nome de usuário','text',false)+field('telefone','Telefone ou WhatsApp','tel',false)+'</div><div class="actions"><button type="submit" class="primary">Salvar perfil</button></div></form><form id="my-email" class="card"><h2>E-mail de login</h2><p>A mudança entra em vigor após confirmar pelos links enviados pelo Supabase.</p><div class="grid">'+field('email','Novo e-mail','email')+'</div><div class="actions"><button type="submit" class="primary">Solicitar alteração</button></div></form>');
 const profileForm=main.querySelector('#my-profile');
 const emailForm=main.querySelector('#my-email');
 main.insertAdjacentHTML('beforeend',`<form id="my-password" class="card">
   <h2>Alterar senha</h2>
   <div class="grid">
     <label>Senha atual<input name="current_password" type="password" autocomplete="current-password" required></label>
     <label>Nova senha<input name="password" type="password" autocomplete="new-password" required></label>
     <label>Confirme a nova senha<input name="confirmation" type="password" autocomplete="new-password" required></label>
   </div>
   <div class="actions"><button type="submit" class="primary">Alterar senha</button></div>
 </form>`);
 const passwordForm=main.querySelector('#my-password');
 const avatar=main.querySelector('#account-avatar');
 const initials=main.querySelector('#account-initials');
 for(const name of ['nome','nome_usuario','telefone'])profileForm.elements[name].value=person[name]||'';
 emailForm.elements.email.value=person.email;
 initials.textContent=person.nome.trim().split(/\s+/).slice(0,2).map(name=>name[0]).join('').toUpperCase();
 const headers=()=>({apikey:key,Authorization:'Bearer '+session.access_token});
 function displayPhoto(blob){
   const imageUrl=URL.createObjectURL(blob);
   avatar.onload=avatar.onerror=()=>URL.revokeObjectURL(imageUrl);
   avatar.src=imageUrl;
   avatar.hidden=false;
   initials.hidden=true;
 }
 if(person.foto_perfil){
   fetch(storagePath.replace('/object/','/object/authenticated/'),{headers:headers(),cache:'no-store'})
     .then(response=>{if(response.ok)return response.blob();})
     .then(blob=>{if(blob && avatar.isConnected && !profileForm.elements.foto.files.length)displayPhoto(blob);})
     .catch(()=>{});
 }
 function validatePhoto(file){
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>3145728)throw new Error('Selecione uma foto JPG, PNG ou WebP de até 3 MB.');
 }
 profileForm.elements.foto.onchange=()=>{
   const file=profileForm.elements.foto.files[0];
   if(!file)return;
   try{validatePhoto(file);displayPhoto(file);message('');}
   catch(error){profileForm.elements.foto.value='';message(error.message,true);}
 };
 bind(profileForm,async data=>{
   const {nome,nome_usuario,telefone}=data;
   if(!nome.trim()||nome.trim().length>150||nome_usuario.trim().length>60||telefone.trim().length>40)throw new Error('Revise o nome, o nome de usuário e o telefone.');
   const file=profileForm.elements.foto.files[0];
   if(file){
     validatePhoto(file);
     const response=await fetch(storagePath,{method:'POST',headers:{...headers(),'Content-Type':file.type,'x-upsert':'true'},body:file});
     if(!response.ok)throw new Error('Não foi possível salvar a foto. Tente novamente.');
   }
   await rest('rpc/atualizar_minha_conta','POST',{nome_conta:nome,usuario_conta:nome_usuario,telefone_conta:telefone,tem_foto:file?true:null});
   await renderMyAccount();
   message('Perfil atualizado.');
 });
 bind(emailForm,async data=>{
   const email=data.email.trim().toLowerCase();
   if(email===person.email.toLowerCase())throw new Error('Informe um e-mail diferente do atual.');
   await api('/auth/v1/user?redirect_to='+encodeURIComponent(location.origin+location.pathname),'PUT',{email});
   message('Alteração solicitada. Confira as mensagens de confirmação nas caixas de e-mail atual e nova.');
 });
 bind(passwordForm,async ({current_password,password,confirmation})=>{
   if(password!==confirmation)throw new Error('A nova senha e a confirmação precisam ser iguais.');
   await api('/auth/v1/user','PUT',{current_password,password});
   passwordForm.reset();
   message('Senha atualizada.');
 });
}
function chooseCondo(){
 nav.replaceChildren();
 menuToggle.hidden=true;
 setMenu(false);
 document.querySelector('#breadcrumb').textContent='Seleção de condomínio';
 heading('Qual condomínio você quer acessar?','Use a mesma conta para acessar os condomínios dos quais você participa.');
 const options=condoChoices.map(condo=>[condo.id,condo.nome]);
 if(adminGeral)options.push(['geral','Administração geral']);
 main.insertAdjacentHTML('beforeend','<form id="choose-condo" class="card login">'+select('condominio','Condomínio',options)+'<div class="actions"><button class="primary" type="submit">Acessar</button><a href="'+condoSignupPath+'">Cadastrar outro condomínio</a></div></form>');
 bind(main.querySelector('#choose-condo'),async ({condominio})=>{
   if(condominio!=='geral'&&!condoChoices.some(condo=>condo.id===condominio))throw new Error('Selecione um condomínio disponível.');
   if(condominio==='geral'&&!adminGeral)throw new Error('Acesso indisponível.');
   activeCondo=condominio==='geral'?null:condominio;
   selectedWorkspace=true;
   await start();
 });
}
let selectedWorkspace=false;
async function render(){
 const gerencia=allowed('gerir_vinculos');
 const sections=settingsItems();
 const staff=adminGeral||roles.length>0;
 const defaultView=staff?'dashboard':'novo';
 view ??= authorizationFocus?'consulta':defaultView;
 const links=staff?[['dashboard','Visão geral'],['consulta','Autorizações']]:[['novo','Nova autorização'],['consulta','Autorizações']];
 if(allowed('ver_envios'))links.push(['veiculos','Veículos']);
 if(staff && (adminGeral || memberships.length))links.push(['novo','Nova autorização']);
 if(gerencia)links.push(['aprovacoes','Aprovações']);
 if(adminGeral&&!activeCondo)links.push(['responsaveis','Proprietários e administradores']);
 if(sections.length)links.push(['configuracoes','Configurações']);
 links.push(['minha-conta','Minha conta']);
 if(staff)links.push(['suporte','Suporte']);
 if(view==='configuracoes'&&(!adminGeral||activeCondo)&&sections.length)view=sections[0][0];
 const settingsSubview=sections.some(([name])=>name===view);
 if(!settingsSubview&&!links.some(([name])=>name===view))view=defaultView;
 const activeView=settingsSubview?'configuracoes':view;
 nav.innerHTML=links.map(([id,label])=>'<button data-view="'+id+'" class="'+(id===activeView?'active':'')+'">'+label+'</button>').join('');
 menuToggle.hidden=false;
 nav.querySelectorAll('button').forEach(btn=>btn.onclick=async()=>{
   view=btn.dataset.view;
   if(view==='consulta')authorizationSearchReset();
   const mobileMenuWasOpen=menuToggle.getAttribute('aria-expanded')==='true';
   setMenu(false);
   if(mobileMenuWasOpen)menuToggle.focus();
   await (view==='novo' ? start() : render()).catch(e=>message(e.message,true));
 });
 if(condoChoices.length>1 || adminGeral&&condoChoices.length){
   const switcher=document.createElement('button');
   switcher.type='button';
   switcher.textContent='Trocar condomínio';
   switcher.onclick=()=>{
     activeCondo=null;
     selectedWorkspace=false;
     view=null;
     formCondo=null;
     authorizationDraft=null;
     authorizationSearchReset();
     chooseCondo();
   };
   nav.append(switcher);
 }
 if(view==='dashboard')await renderDashboard();else if(view==='importacao')await renderImport();else if(view==='cadastro')await renderAdmin();else if(view==='aprovacoes')await renderApprovals();else if(view==='permissoes')await renderPermissions();else if(view==='consulta')await renderList();else if(view==='veiculos')await renderVehicles();else if(view==='responsaveis')await renderResponsaveis();else if(view==='usuarios')await renderUsers();else if(view==='modelos')await renderMessageTemplates();else if(view==='garagem')await renderGarageTemplates();else if(view==='email')await renderEmailSettings();else if(view==='capa')await renderCoverSettings();else if(view==='configuracoes')await renderSettings();else if(view==='minha-conta')await renderMyAccount();else if(view==='suporte')await renderSupport();else renderNew();
}
function authorizationSearchReset(){
 authorizationFocus=null;
 authorizationQuery='';
 const url=new URL(location.href);
 url.searchParams.delete('autorizacao');
 history.replaceState(null,'',url);
}
async function start(){
 if(new URLSearchParams(location.search).get('funcoes')==='1'){showFunctions();return;}
 await resolveLandingCondo();
 if(!session){
   if(isCondoSignup())renderCondoSignup();
   else if(authorizationFocus){landingIntent='consulta';login();}
   else if(new URLSearchParams(location.search).get('cadastro')==='1')await renderSignup();
   else await showLanding();
   return;
 }
 if(session.expires_at && session.expires_at<=Date.now()/1000+30){try{save(await api('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:session.refresh_token},null));}catch{save(null);login();return;}}
 if(isCondoSignup()){renderCondoSignup();return;}
 document.body.classList.remove('landing-page');
 logout.hidden=false;
 const userId=encodeURIComponent(session.user.id);
 let permissions;
 [adminGeral,units,roles,memberships,permissions,requestedLinks,condoChoices]=await Promise.all([rest('rpc/sou_admin_geral','POST',{}),rest('unidades?select=id,nome,condominio,condominios(id,nome,capa_formulario_ativa)&order=nome'),rest('equipe?select=papel,condominio&ativo=eq.true&pessoa=eq.'+userId),rest('vinculos?select=unidade&fim=is.null&pessoa=eq.'+userId),rest('permissoes_perfil?select=*'),rest('solicitacoes_vinculo?select=estado&pessoa=eq.'+userId),api('/rest/v1/condominios?select=id,nome&order=nome')]);
 permissionsByRole=Object.fromEntries(permissions.map(p=>[p.perfil,p]));
 if(activeCondo&&!condoChoices.some(condo=>condo.id===activeCondo)){activeCondo=null;selectedWorkspace=false;view=null;}
 if(!activeCondo&&!selectedWorkspace&&condoChoices.length>1){chooseCondo();return;}
 if(!activeCondo&&!adminGeral&&condoChoices.length===1)activeCondo=condoChoices[0].id;
 if(activeCondo){
   roles=roles.filter(role=>role.condominio===activeCondo);
   units=units.filter(unit=>unit.condominio===activeCondo);
   const unitIds=new Set(units.map(unit=>unit.id));
   memberships=memberships.filter(link=>unitIds.has(link.unidade));
 }
 document.querySelector('#breadcrumb').textContent=condoChoices.find(condo=>condo.id===activeCondo)?.nome||(adminGeral?'Administração geral':'Autorizações de acesso');
 await render();
}
logout.onclick=async()=>{try{await api('/auth/v1/logout','POST');}finally{save(null);activeCondo=null;selectedWorkspace=false;authorizationDraft=null;view=null;formCondo=null;landingIntent=null;authorizationSearchReset();await start();}};
const authReturn=new URLSearchParams(location.hash.slice(1));
if(authReturn.get('type')==='signup' && !authReturn.get('error')){
 history.replaceState(null,'',location.pathname+location.search);
 login();
 message('E-mail confirmado. Entre na sua conta para continuar.');
}else if(authReturn.get('type')==='email_change' && !authReturn.get('error')){
 history.replaceState(null,'',location.pathname+location.search);
 view='minha-conta';
 start().then(()=>message('Confirmação recebida. Se o Google ou o Supabase enviou outro link, abra-o para concluir a mudança.')).catch(e=>{login();message(e.message,true);});
}else if(!acceptInvite())start().catch(e=>{heading('Não foi possível abrir a conta','Atualize a página ou entre novamente.');message(e.message,true);});






































