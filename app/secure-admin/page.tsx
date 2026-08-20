import { desc, eq } from "drizzle-orm";
import { getDb } from "../../db";
import { caseMessages, evidence, reports } from "../../db/schema";
import { requireAdminPage } from "../admin-auth";
import AdminConsole from "./admin-console";
export const dynamic = "force-dynamic";
export default async function SecureAdminPage() {
  const user = await requireAdminPage();
  const db=getDb();
  const caseRows=await db.select({id:reports.id,caseId:reports.caseId,incidentType:reports.incidentType,incidentDate:reports.incidentDate,location:reports.location,serviceBranch:reports.serviceBranch,personsInvolved:reports.personsInvolved,description:reports.description,witnesses:reports.witnesses,status:reports.status,assignedTo:reports.assignedTo,submittedAt:reports.submittedAt,updatedAt:reports.updatedAt}).from(reports).orderBy(desc(reports.submittedAt)).limit(200);
  const evidenceRows=await db.select({id:evidence.id,reportId:evidence.reportId,originalName:evidence.originalName,contentType:evidence.contentType,size:evidence.size}).from(evidence);
  const messageRows=await db.select({id:caseMessages.id,reportId:caseMessages.reportId,sender:caseMessages.sender,message:caseMessages.message,createdAt:caseMessages.createdAt}).from(caseMessages).orderBy(caseMessages.createdAt);
  const cases=caseRows.map(item=>({...item,evidence:evidenceRows.filter(file=>file.reportId===item.id),messages:messageRows.filter(message=>message.reportId===item.id)}));
  return <AdminConsole initialCases={cases} adminName={user.displayName} signOutPath="/api/admin/logout"/>;
}
