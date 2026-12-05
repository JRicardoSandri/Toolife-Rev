import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, randomUUID, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
const derive = promisify(scrypt);
const db = new DatabaseSync(process.env.DATABASE_PATH || 'toolife.sqlite');
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, email TEXT UNIQUE, salt TEXT, hash TEXT, name TEXT, clinic TEXT, role TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, uid TEXT REFERENCES users, expires INTEGER);
CREATE TABLE IF NOT EXISTS tickets(seq INTEGER PRIMARY KEY, clinic TEXT, creator TEXT REFERENCES users, request TEXT, title TEXT, service TEXT, location TEXT, impact TEXT, status TEXT, owner TEXT REFERENCES users, timeline TEXT, UNIQUE(creator,request));`);
const digest = v => createHash('sha256').update(v).digest('hex');
if (process.argv[2] === 'user') {
  const [email,name,clinic,role] = process.argv.slice(3);
  const password = process.env.TOOLIFE_PASSWORD;
  if (!email || !name || !clinic || !['clinica','tecnico'].includes(role) || !password || password.length < 12) throw Error('Informe email, nome, clínica, perfil e TOOLIFE_PASSWORD com 12+ caracteres');
  const salt = randomBytes(16).toString('hex');
  const hash = (await derive(password,salt,64)).toString('hex');
  db.prepare('INSERT INTO users VALUES(?,?,?,?,?,?,?)').run(randomUUID(),email.trim().toLowerCase(),salt,hash,name,clinic,role);
  process.exit(0);
}
function fail(status,message) { throw Object.assign(Error(message),{status}); }
function field(body,key,max=200) {
  const value=body?.[key];
  if(typeof value!=='string'||!value.trim()||value.length>max) fail(400,'Campo inválido: '+key);
  return value.trim();
}
function present(t) {
  return {id:'TL-'+t.seq,title:t.title,service:t.service,location:t.location,impact:t.impact,status:t.status,owner:t.owner, nextAction:t.status==='Aberto'?'Aguardando técnico':t.status==='Concluído'?'Atendimento encerrado':'Em atendimento',timeline:JSON.parse(t.timeline)};
}
const attempts=new Map();
setInterval(()=>{for(const [key,item] of attempts) if(item.until<Date.now()) attempts.delete(key);},60000).unref();
async function route(req) {
  const path=req.url;
  if(req.method==='GET'&&path==='/health') return {ok:true};
  let raw=''; for await(const chunk of req){raw+=chunk;if(raw.length>16000) fail(413,'Requisição grande');}
  let b; try{b=JSON.parse(raw||'{}');}catch{fail(400,'JSON inválido');}
  if(req.method==='POST'&&path==='/login'){
    const email=field(b,'email').toLowerCase();
    const attempt=attempts.get(email);
    if(attempt?.count>=10 && attempt.until>Date.now()) fail(429,'Tente novamente em alguns minutos');
    attempts.set(email,attempt?.until>Date.now()?{...attempt,count:attempt.count+1}:{count:1,until:Date.now()+600000});
    const u=db.prepare('SELECT * FROM users WHERE email=?').get(email);
    if(typeof b.password!=='string'||b.password.length>1024) fail(400,'Senha inválida');
    const hash=await derive(b.password,u?.salt||'invalid',64);
    if(!u||!timingSafeEqual(hash,Buffer.from(u.hash,'hex'))) fail(401,'E-mail ou senha incorretos');
    attempts.delete(email);
    const token=randomBytes(32).toString('hex');
    db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(token),u.id,Date.now()+8*3600000);
    return {token,user:{id:u.id,name:u.name,clinic:u.clinic,role:u.role}};
  }
  const token=digest((req.headers.authorization||'').replace(/^Bearer /,''));
  const u=db.prepare('SELECT u.* FROM users u JOIN sessions s ON u.id=s.uid WHERE s.token=? AND s.expires>?').get(token,Date.now());
  if(!u) fail(401,'Entre novamente');
  if(path==='/logout'&&req.method==='POST'){db.prepare('DELETE FROM sessions WHERE token=?').run(token);return {};}
  if(path==='/tickets'&&req.method==='GET') return db.prepare('SELECT * FROM tickets WHERE clinic=? ORDER BY seq DESC').all(u.clinic).map(present);
  const event=(title,detail)=>({title,detail:u.name+' · '+detail,time:new Date().toISOString()});
  if(path==='/tickets'&&req.method==='POST'){
    const request=field(b,'request');
    db.prepare('INSERT INTO tickets(clinic,creator,request,title,service,location,impact,status,timeline) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(creator,request) DO NOTHING').run(u.clinic,u.id,request,field(b,'description',3000),field(b,'service'),field(b,'location'),field(b,'impact'),'Aberto',JSON.stringify([event('Aberto','Solicitação recebida')]));
    return present(db.prepare('SELECT * FROM tickets WHERE creator=? AND request=?').get(u.id,request));
  }
  const match=/^\/tickets\/TL-(\d+)$/.exec(path);
  if(match&&req.method==='PATCH'){
    if(u.role!=='tecnico') fail(403,'Acesso exclusivo do técnico');
    const t=db.prepare('SELECT * FROM tickets WHERE seq=? AND clinic=?').get(match[1],u.clinic);
    if(!t) fail(404,'Chamado indisponível');
    const status=field(b,'status');
    if(!((t.status==='Aberto'&&status==='Em atendimento')||(t.status==='Em atendimento'&&t.owner===u.id&&['Em atendimento','Concluído'].includes(status)))) fail(409,'Atualize a fila e confira o responsável');
    const timeline=[event(status,field(b,'note',2000)),...JSON.parse(t.timeline)];
    db.prepare('UPDATE tickets SET status=?,owner=?,timeline=? WHERE seq=?').run(status,u.id,JSON.stringify(timeline),t.seq);
    return present({...t,status,owner:u.id,timeline:JSON.stringify(timeline)});
  }
  fail(404,'Rota indisponível');
}
http.createServer(async(req,res)=>{
  try { const result=await route(req);res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(result)); }
  catch(e){res.writeHead(e.status||500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.status?e.message:'Falha interna'}));}
}).listen(Number(process.env.PORT||3000),'0.0.0.0');
