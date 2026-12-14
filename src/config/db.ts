import pg from "pg";
import { DATABASE } from "./env.ts";

const { Pool } = pg;

export const db = new Pool({
  connectionString: DATABASE,
});
