import { getDb } from "../../../db"; import { evidence, reports } from "../../../db/schema";
const allowed = new Set(["image/jpeg","image/png","video/mp4","video/quicktime","audio/mpeg","audio/wav","application/pdf"]);
const clean = (value: FormDataEntryValue | null, max: number) => typeof value === "string" ? value.trim().slice(0,max) : "";
const bytesToHex = (bytes:ArrayBuffer) => [...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,"0")).join("");
export async function POST(request: Request) {
 try { const data = await request.formData(); const fields = { incidentType:clean(data.get("incidentType"),100), incidentDate:clean(data.get("date"),20), location:clean(data.get("location"),150), serviceBranch:clean(data.get("serviceBranch"),80), personsInvolved:clean(data.get("personsInvolved"),1500), description:clean(data.get("description"),6000), witnesses:clean(data.get("witnesses"),1500) };
  if (!fields.incidentType || !fields.incidentDate || !fields.location || !fields.serviceBranch || fields.personsInvolved.length < 10 || fields.description.length < 30) return Response.json({error:"Complete all required incident details."},{status:400});
  const files = data.getAll("evidence").filter((item):item is File=>item instanceof File && item.size > 0); if (files.length > 5) return Response.json({error:"A maximum of five evidence files is allowed."},{status:400});
  for (const file of files) if (!allowed.has(file.type) || file.size > 20*1024*1024) return Response.json({error:`${file.name} is not an allowed file or exceeds 20 MB.`},{status:400});
  const random = crypto.getRandomValues(new Uint8Array(9)); const accessKey = bytesToHex(random.buffer).toUpperCase().match(/.{1,4}/g)!.join("-"); const year = String(new Date().getUTCFullYear()).slice(-2);
  const caseId = `PIR-${year}-${crypto.getRandomValues(new Uint32Array(1))[0].toString().slice(0,6).padStart(6,"0")}`; const accessHash = bytesToHex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(`${caseId}:${accessKey}`))); const now = new Date().toISOString();
  const db = getDb(); const [report] = await db.insert(reports).values({...fields,caseId,accessHash,submittedAt:now,updatedAt:now}).returning({id:reports.id});
  for (const file of files) { const ext = file.name.includes(".") ? file.name.split(".").pop()!.replace(/[^a-z0-9]/gi,"").slice(0,8) : "bin"; const objectKey = `${caseId}/${crypto.randomUUID()}.${ext}`; const data=Buffer.from(await file.arrayBuffer()); await db.insert(evidence).values({reportId:report.id,objectKey,originalName:file.name.slice(0,180),contentType:file.type,size:file.size,data,createdAt:now}); }
  return Response.json({caseId,accessKey},{status:201,headers:{"cache-control":"no-store"}});
 } catch { return Response.json({error:"The secure submission service is temporarily unavailable. Please try again."},{status:500}); }
}
