export function fail(message,status=400){throw Object.assign(new Error(message),{status});}
export function text(v,min,max,label){if(typeof v!=='string'||v.trim().length<min||v.trim().length>max)fail(`Enter ${label} (${min}–${max} characters).`);return v.trim();}
export function email(v){const e=text(v,3,254,'email').toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))fail('Enter a valid email.');return e;}
export function password(v){if(typeof v!=='string'||v.length<12||Buffer.byteLength(v)>72)fail('Password must be at least 12 characters and at most 72 bytes.');return v;}
export const types=['Full-time','Internship','Part-time','Contract'];
export const modes=['Remote','Hybrid','On-site'];
export const categories=['Engineering','Design','Product','Marketing','Operations','Data'];
export const statuses=['Applied','Shortlisted','Interview','Offered','Rejected','Withdrawn'];
export function jobInput(b){const title=text(b.title,3,100,'job title'),company=text(b.company,2,90,'company'),location=text(b.location,2,100,'location'),description=text(b.description,30,5000,'description'),salary=text(b.salary,2,100,'compensation');if(!types.includes(b.type)||!modes.includes(b.mode)||!categories.includes(b.category))fail('Choose valid job filters.');const skills=text(b.skills,2,300,'skills').split(',').map(s=>s.trim()).filter(Boolean);if(!skills.length||skills.length>12||skills.some(s=>s.length>50))fail('Enter up to 12 skills, each at most 50 characters.');return {title,company,location,description,salary,type:b.type,mode:b.mode,category:b.category,skills};}
export function registration(b){if(!['candidate','recruiter'].includes(b.role))fail('Choose candidate or recruiter.');return {name:text(b.name,2,80,'name'),email:email(b.email),password:password(b.password),role:b.role};}
export function pdfInput(v){if(typeof v!=='string'||v.length>1398104||!v.length||v.length%4||!(/^[A-Za-z0-9+/]+={0,2}$/).test(v))fail('Upload a PDF resume up to 1 MB.');const buf=Buffer.from(v,'base64');if(buf.length>1048576||buf.toString('base64')!==v||buf.subarray(0,5).toString()!=='%PDF-'||!buf.subarray(-1024).toString().includes('%%EOF'))fail('Upload a valid PDF resume up to 1 MB.');return v;}
export function applicationInput(b){return {coverLetter:text(b.coverLetter||'',0,2000,'cover letter'),resume:pdfInput(b.resume)};}
export function canMove(from,to,actor){if(actor==='candidate')return ['Applied','Shortlisted','Interview','Offered'].includes(from)&&to==='Withdrawn';if(actor!=='recruiter')return false;return ({Applied:['Shortlisted','Rejected'],Shortlisted:['Interview','Rejected'],Interview:['Offered','Rejected'],Offered:[],Rejected:[],Withdrawn:[]}[from]||[]).includes(to);}
export function escapeRegex(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
