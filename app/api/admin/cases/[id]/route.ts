import { eq } from "drizzle-orm";
import { getAuthorizedAdmin } from "../../../../admin-auth";
import { getDb } from "../../../../../db";
import { auditEvents, caseMessages, caseNotes, reports } from "../../../../../db/schema";
const allowedStatuses=new Set(["RECEIVED","UNDER REVIEW","ACTION REQUIRED","REFERRED","RESOLVED","CLOSED"]);
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){
 const admin=await getAuthorizedAdmin(); if(!admin)return Response.json({error:"Unauthorised."},{status:401});
 const id=Number((await params).id); if(!Number.isInteger(id))return Response.json({error:"Invalid case."},{status:400});
 const body=await request.json() as {status?:string;assignedTo?:string;note?:string;adminMessage?:string}; const status=(body.status||"").trim().toUpperCase(); const assignedTo=(body.assignedTo||"").trim().slice(0,160); const note=(body.note||"").trim().slice(0,2000); const adminMessage=(body.adminMessage||"").trim().slice(0,1500);
 if(!allowedStatuses.has(status))return Response.json({error:"Invalid case status."},{status:400});
 const db=getDb(); const [existing]=await db.select({id:reports.id,status:reports.status,assignedTo:reports.assignedTo}).from(reports).where(eq(reports.id,id)).limit(1); if(!existing)return Response.json({error:"Case not found."},{status:404});
 const now=new Date().toISOString(); await db.update(reports).set({status,assignedTo:assignedTo||null,updatedAt:now}).where(eq(reports.id,id));
 if(note)await db.insert(caseNotes).values({reportId:id,authorEmail:admin.email,note,createdAt:now});
 let savedMessage=null;if(adminMessage){[savedMessage]=await db.insert(caseMessages).values({reportId:id,sender:"ADMIN",message:adminMessage,createdAt:now}).returning({id:caseMessages.id,sender:caseMessages.sender,message:caseMessages.message,createdAt:caseMessages.createdAt});}
 await db.insert(auditEvents).values({reportId:id,actorEmail:admin.email,action:"CASE_UPDATED",detail:JSON.stringify({fromStatus:existing.status,toStatus:status,fromAssignee:existing.assignedTo,toAssignee:assignedTo||null,noteAdded:Boolean(note),reporterMessageSent:Boolean(adminMessage)}),createdAt:now});
 return Response.json({case:{status,assignedTo:assignedTo||null,updatedAt:now},message:savedMessage});
}
