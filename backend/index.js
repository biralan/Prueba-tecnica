import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db from './db.js';
import {auth} from './authMiddleware.js';
import {uuid, nowIso} from './util.js';

const app = express();
app.use(cors());
app.use(express.json());


app.get('/api/health', (req,res)=> res.json({ok:true}));


app.post('/api/auth/register', (req,res)=>{
  const {email, password} = req.body || {};
  if(!email || !password) return res.status(400).json({error:'email & password required'});
  const id = uuid();
  const password_hash = bcrypt.hashSync(password, 10);
  const created_at = nowIso();
  try{
    db.prepare(`INSERT INTO users(id,email,password_hash,created_at) VALUES (?,?,?,?)`)
      .run(id, email, password_hash, created_at);
    res.status(201).json({id, email, created_at});
  }catch(e){
    if(String(e).includes('UNIQUE')) return res.status(409).json({error:'email already used'});
    res.status(500).json({error:'db error'});
  }
});

app.post('/api/auth/login', (req,res)=>{
  const {email, password} = req.body || {};
  const row = db.prepare('SELECT * FROM users WHERE email=?').get(email);
  if(!row) return res.status(401).json({error:'bad credentials'});
  const ok = bcrypt.compareSync(password, row.password_hash);
  if(!ok) return res.status(401).json({error:'bad credentials'});
  const token = jwt.sign({sub: row.id, email: row.email}, process.env.JWT_SECRET || 'super_secret_key', {expiresIn:'2h'});
  res.json({accessToken: token});
});

app.get('/api/me', auth, (req,res)=>{
  const row = db.prepare('SELECT id,email,created_at FROM users WHERE id=?').get(req.user.sub);
  res.json(row);
});


app.post('/api/tasks', auth, (req,res)=>{
  const {title, description='', priority='media'} = req.body || {};
  if(!title) return res.status(400).json({error:'title required'});
  const id = uuid();
  const created_at = nowIso();
  const updated_at = created_at;
  const status = 'todo';
  db.prepare(`INSERT INTO tasks(id,user_id,title,description,priority,status,created_at,updated_at)
              VALUES (?,?,?,?,?,?,?,?)`)
    .run(id, req.user.sub, title, description, priority, status, created_at, updated_at);
  const task = db.prepare('SELECT * FROM tasks WHERE id=?').get(id);
  res.status(201).json(task);
});

app.get('/api/tasks', auth, (req,res)=>{
  const {status} = req.query;
  let q = 'SELECT * FROM tasks WHERE user_id=?';
  const params = [req.user.sub];
  if(status){ q += ' AND status=?'; params.push(status); }
  q += ' ORDER BY created_at DESC';
  const rows = db.prepare(q).all(...params);
  res.json(rows);
});

app.patch('/api/tasks/:id/status', auth, (req,res)=>{
  const id = req.params.id;
  const {status} = req.body || {};
  const valid = ['todo','in_progress','done'];
  if(!valid.includes(status)) return res.status(400).json({error:'invalid status'});
  const t = db.prepare('SELECT * FROM tasks WHERE id=? AND user_id=?').get(id, req.user.sub);
  if(!t) return res.status(404).json({error:'not found'});
  db.prepare('UPDATE tasks SET status=?, updated_at=? WHERE id=?')
    .run(status, nowIso(), id);
  res.json(db.prepare('SELECT * FROM tasks WHERE id=?').get(id));
});

app.delete('/api/tasks/:id', auth, (req,res)=>{
  const id = req.params.id;
  const info = db.prepare('DELETE FROM tasks WHERE id=? AND user_id=?').run(id, req.user.sub);
  if(info.changes === 0) return res.status(404).json({error:'not found'});
  res.status(204).end();
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, ()=>{
  console.log('API escuchando por http://localhost:'+PORT);
});
