import { eq } from "drizzle-orm";
import { getAuthorizedAdmin } from "../../../../admin-auth";
import { getDb } from "../../../../../db";
import { auditEvents, evidence } from "../../../../../db/schema";
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 const admin=await getAuthorizedAdmin(); if(!admin)return Response.json({error:"Unauthorised."},{status:401});
 const id=Number((await params).id); const db=getDb(); const [file]=await db.select().from(evidence).where(eq(evidence.id,id)).limit(1); if(!file)return Response.json({error:"Evidence not found."},{status:404});
 await db.insert(auditEvents).values({reportId:file.reportId,actorEmail:admin.email,action:"EVIDENCE_VIEWED",detail:JSON.stringify({evidenceId:file.id,fileName:file.originalName}),createdAt:new Date().toISOString()});
 const safeName=file.originalName.replace(/[\r\n"]/g,"_"); return new Response(new Uint8Array(file.data),{headers:{"content-type":file.contentType,"content-disposition":`inline; filename="${safeName}"`,"cache-control":"private, no-store","x-content-type-options":"nosniff"}});
}
