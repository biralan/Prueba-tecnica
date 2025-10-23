import 'dotenv/config';
import bcrypt from 'bcrypt';
import db from './db.js';
import { nowIso } from './util.js';
import crypto from 'crypto';

function id(){ return crypto.randomUUID(); }

const email = process.env.SEED_EMAIL || 'Bryan@M';
const pass  = process.env.SEED_PASSWORD || 'Prueba123!';

try{
  const exists = db.prepare('SELECT id FROM users WHERE email=?').get(email);
  let userId;
  if(!exists){
    userId = id();
    db.prepare('INSERT INTO users(id,email,password_hash,created_at) VALUES (?,?,?,?)')
      .run(userId, email, bcrypt.hashSync(pass,10), nowIso());
  }else{
    userId = exists.id;
  }

  const titles = [
    ['Configurar entorno', 'Preparar variables y dependencias', 'alta', 'todo'],
    ['Diseñar esquema DB', 'Tablas, índices y relaciones', 'media', 'in_progress'],
    ['Pantalla de login', 'Formulario + JWT', 'alta', 'todo'],
    ['Kanban básico', 'UI 3 columnas', 'media', 'in_progress'],
    ['README inicial', 'Pasos de ejecución', 'baja', 'done'],
  ];

  for(const [title, desc, priority, status] of titles){
    const existsTask = db.prepare('SELECT id FROM tasks WHERE title=? AND user_id=?').get(title, userId);
    if(!existsTask){
      db.prepare(`INSERT INTO tasks(id,user_id,title,description,priority,status,created_at,updated_at)
                  VALUES (?,?,?,?,?,?,?,?)`)
        .run(id(), userId, title, desc, priority, status, nowIso(), nowIso());
    }
  }
  console.log('Seed OK for', email);
}catch(e){
  console.error('Seed error', e);
}
