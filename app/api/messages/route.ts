import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { caseMessages, reports } from "../../../db/schema";
const bytesToHex=(bytes:ArrayBuffer)=>[...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,"0")).join("");
export async function POST(request:Request){
 try{const body=await request.json() as {caseId?:string;accessKey?:string;message?:string};const caseId=(body.caseId||"").trim().toUpperCase().slice(0,32);const accessKey=(body.accessKey||"").trim().toUpperCase().slice(0,32);const message=(body.message||"").trim().slice(0,1500);
 if(!caseId||!accessKey||message.length<2)return Response.json({error:"Enter your case credentials and a message."},{status:400});
 const hash=bytesToHex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(`${caseId}:${accessKey}`)));const db=getDb();const [record]=await db.select({id:reports.id}).from(reports).where(and(eq(reports.caseId,caseId),eq(reports.accessHash,hash))).limit(1);if(!record)return Response.json({error:"The Case ID or Access Key is incorrect."},{status:404});
 const [latest]=await db.select({createdAt:caseMessages.createdAt}).from(caseMessages).where(and(eq(caseMessages.reportId,record.id),eq(caseMessages.sender,"REPORTER"))).orderBy(desc(caseMessages.createdAt)).limit(1);
 if(latest&&Date.now()-new Date(latest.createdAt).getTime()<30000)return Response.json({error:"Please wait before sending another message."},{status:429});
 const createdAt=new Date().toISOString();const [saved]=await db.insert(caseMessages).values({reportId:record.id,sender:"REPORTER",message,createdAt}).returning({id:caseMessages.id,sender:caseMessages.sender,message:caseMessages.message,createdAt:caseMessages.createdAt});
 return Response.json({message:saved},{status:201,headers:{"cache-control":"no-store"}});
 }catch{return Response.json({error:"The secure message could not be sent."},{status:500});}
}
