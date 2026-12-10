// GLB 2.0 parser and lossless metadata editor. Geometry chunks are never decoded or re-encoded here.
export function readGLB(buffer) {
  const v = new DataView(buffer);
  if (buffer.byteLength < 20 || v.getUint32(0,true)!==0x46546c67 || v.getUint32(4,true)!==2 || v.getUint32(8,true)!==buffer.byteLength) throw new Error('El archivo no es un GLB 2.0 válido.');
  let offset=12, chunks=[], json;
  while(offset<buffer.byteLength){
    if(offset+8>buffer.byteLength) throw new Error('Cabecera GLB incompleta.');
    const length=v.getUint32(offset,true),type=v.getUint32(offset+4,true); offset+=8;
    if(length%4 || offset+length>buffer.byteLength) throw new Error('Bloque GLB inválido.');
    const data=new Uint8Array(buffer,offset,length); chunks.push({type,data});
    if(type===0x4e4f534a){if(json)throw new Error('JSON duplicado');json=JSON.parse(new TextDecoder().decode(data).trim());}
    offset+=length;
  }
  if(!json || chunks[0].type!==0x4e4f534a)throw new Error('Falta el bloque JSON inicial.');
  return {json,chunks};
}
export function renameGLB(parsed,names){
  const json=structuredClone(parsed.json);
  for(const [index,name] of names){ if(!json.nodes?.[index])throw new Error('Índice de nodo inválido.'); if(name.trim())json.nodes[index].name=name.trim();else delete json.nodes[index].name; }
  return writeGLB(parsed,json);
}
export function writeGLB(parsed,json){
  const raw=new TextEncoder().encode(JSON.stringify(json)), padded=new Uint8Array(Math.ceil(raw.length/4)*4);padded.fill(32);padded.set(raw);
  const chunks=parsed.chunks.map((c,i)=>i===0?{type:c.type,data:padded}:c);
  const total=12+chunks.reduce((n,c)=>n+8+c.data.length,0),out=new Uint8Array(total),v=new DataView(out.buffer);
  v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,total,true);let p=12;
  for(const c of chunks){v.setUint32(p,c.data.length,true);v.setUint32(p+4,c.type,true);out.set(c.data,p+8);p+=8+c.data.length;}
  return out;
}