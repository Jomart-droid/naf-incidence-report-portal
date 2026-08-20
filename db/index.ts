import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
const globalForDb=globalThis as unknown as {portalPool?:Pool};
const pool=globalForDb.portalPool??new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.NODE_ENV==="production"?{rejectUnauthorized:false}:undefined,max:5});
if(process.env.NODE_ENV!=="production")globalForDb.portalPool=pool;
export function getDb(){if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL is not configured.");return drizzle(pool,{schema});}
