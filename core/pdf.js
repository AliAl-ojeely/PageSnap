// Minimal PDF 1.4 writer. Each page contains a local JPEG image XObject.
const enc=new TextEncoder();
export function buildPDF(pages){
  if(!pages.length)throw new Error('empty');
  const chunks=[],offsets=[0];let length=0;
  const put=x=>{const b=typeof x==='string'?enc.encode(x):x;chunks.push(b);length+=b.byteLength;};
  const obj=(n,body)=>{offsets[n]=length;put(`${n} 0 obj\n`);body();put('\nendobj\n');};
  const stream=(dict,bytes)=>{put(`<< ${dict} /Length ${bytes.byteLength} >>\nstream\n`);put(bytes);put('\nendstream');};
  put('%PDF-1.4\n');obj(1,()=>put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2,()=>put(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`));
  pages.forEach((p,i)=>{const n=3+i*3;const dw=p.dw.toFixed(4),dh=p.dh.toFixed(4),x=((p.pw-p.dw)/2).toFixed(4),y=(p.ph-p.margin-p.dh).toFixed(4);
    obj(n,()=>put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${p.pw} ${p.ph}] /Resources << /XObject << /Im0 ${n+1} 0 R >> >> /Contents ${n+2} 0 R >>`));
    obj(n+1,()=>stream(`/Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`,p.jpeg));
    obj(n+2,()=>stream('',enc.encode(`q\n${dw} 0 0 ${dh} ${x} ${y} cm\n/Im0 Do\nQ\n`)));
  });
  const xref=length;put(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);for(let i=1;i<offsets.length;i++)put(`${String(offsets[i]).padStart(10,'0')} 00000 n \n`);put(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks,{type:'application/pdf'});
}
