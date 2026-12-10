import fs from 'node:fs';
import assert from 'node:assert/strict';
import {readGLB,renameGLB} from '../glb.js';
const raw=fs.readFileSync(new URL('../models/BajoMB09.glb',import.meta.url));
const p=readGLB(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
const names=new Map([[0,'Estructura prueba'],[34,'Último conjunto']]);
const q=readGLB(renameGLB(p,names).buffer);
for(const [i,name] of names)assert.equal(q.json.nodes[i].name,name);
for(let i=1;i<p.chunks.length;i++){assert.equal(q.chunks[i].type,p.chunks[i].type);assert.deepEqual(q.chunks[i].data,p.chunks[i].data);}
const normalized=structuredClone(q.json);for(const i of names.keys()){if(p.json.nodes[i].name!==undefined)normalized.nodes[i].name=p.json.nodes[i].name;else delete normalized.nodes[i].name;}
assert.deepEqual(normalized,p.json);
console.log('OK: nombres editados, JSON restante intacto, bloque BIN idéntico.');