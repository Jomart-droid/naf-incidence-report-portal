import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
const COOKIE="naf_admin_session";
function signature(){const secret=process.env.SESSION_SECRET||"";return createHmac("sha256",secret).update("authorised-admin").digest("hex");}
function valid(value:string|undefined){if(!value||!process.env.SESSION_SECRET)return false;const expected=signature();if(value.length!==expected.length)return false;return timingSafeEqual(Buffer.from(value),Buffer.from(expected));}
export async function requireAdminPage(){const jar=await cookies();if(!valid(jar.get(COOKIE)?.value))redirect("/admin-login");return{email:process.env.ADMIN_EMAIL||"Portal administrator",displayName:"Portal Administrator"};}
export async function getAuthorizedAdmin(){const jar=await cookies();if(!valid(jar.get(COOKIE)?.value))return null;return{email:process.env.ADMIN_EMAIL||"admin"};}
export function createAdminSession(){return signature();}
export const adminCookieName=COOKIE;
