import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { networkInterfaces } from 'node:os';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: '*' }, maxHttpBufferSize: 1e8 });
const PORT = Number(process.env.PORT || 3000);
const filesDir = path.resolve('server/uploads');
fs.mkdirSync(filesDir, { recursive: true });
app.use(cors()); app.use(express.json({ limit: '2mb' }));
const clients = new Map(); const transfers = new Map();
const decoded = value => { try { return decodeURIComponent(String(value || '')); } catch { return String(value || ''); } };
const safeName = (name = 'arquivo') => path.basename(decoded(name)).replace(/[\x00-\x1f]/g, '_').slice(0, 240) || 'arquivo';
const safeFolder = value => decoded(value).split('/').filter(part => part && part !== '.' && part !== '..').map(part => part.replace(/[\\:\x00-\x1f]/g, '_').slice(0, 120)).join('/').slice(0, 500);
const publicClients = () => [...clients.values()].map(({ id, name, kind }) => ({ id, name, kind }));
function lanAddresses() { const found=[]; for (const records of Object.values(networkInterfaces())) for (const item of records || []) if (item.family === 'IPv4' && !item.internal) found.push(item.address); return [...new Set(found)]; }
app.get('/api/info', (_req,res)=>res.json({ addresses:lanAddresses(), port:PORT, devices:publicClients() }));
app.get('/api/files', (_req,res)=>res.json([...transfers.values()].map(({id,name,size,from,createdAt,folder,relativePath})=>({id,name,size,from,createdAt,folder,relativePath})).sort((a,b)=>b.createdAt-a.createdAt)));
app.post('/api/upload',(req,res)=>{
  const name=safeName(req.headers['x-file-name']||'arquivo'), size=Number(req.headers['x-file-size']||0), from=safeName(req.headers['x-device-name']||'Dispositivo'), folder=safeFolder(req.headers['x-folder-name']||''), relativePath=safeFolder(req.headers['x-relative-path']||''), id=randomUUID(), dest=path.join(filesDir,id), out=fs.createWriteStream(dest); let received=0;
  req.on('data',chunk=>{received+=chunk.length;io.emit('upload:progress',{id,name,received,size});}); req.pipe(out);
  out.on('finish',()=>{transfers.set(id,{id,name,size:received||size,from,createdAt:Date.now(),folder,relativePath,path:dest});io.emit('file:ready',{id,name,size:received||size,from,createdAt:Date.now(),folder,relativePath});res.json({id,name,size:received||size});});
  out.on('error',err=>{fs.rm(dest,{force:true},()=>{});res.status(500).json({error:err.message});}); req.on('aborted',()=>fs.rm(dest,{force:true},()=>{}));
});
app.get('/api/files/:id/download',(req,res)=>{const file=transfers.get(req.params.id);if(!file||!fs.existsSync(file.path))return res.status(404).json({error:'Arquivo não encontrado.'});res.download(file.path,file.name);});
app.delete('/api/files/:id',(req,res)=>{const file=transfers.get(req.params.id);if(file){fs.rm(file.path,{force:true},()=>{});transfers.delete(file.id);io.emit('file:removed',file.id);}res.status(204).end();});
app.get('/health',(_req,res)=>res.json({ok:true}));
io.on('connection',socket=>{clients.set(socket.id,{id:socket.id,name:safeName(socket.handshake.auth?.name||'Dispositivo'),kind:socket.handshake.auth?.kind==='mobile'?'mobile':'computer'});socket.emit('devices:update',publicClients());io.emit('devices:update',publicClients());socket.on('disconnect',()=>{clients.delete(socket.id);io.emit('devices:update',publicClients());});});
const dist=path.resolve('client/dist'); if(fs.existsSync(dist)){app.use(express.static(dist));app.get('*',(_req,res)=>res.sendFile(path.join(dist,'index.html')));}
httpServer.listen(PORT,'0.0.0.0',()=>{console.log('\n  LanDrop está pronto na rede local');for(const address of lanAddresses())console.log('  http://'+address+':'+PORT);console.log('  Neste dispositivo: http://localhost:'+PORT+'\n');});
