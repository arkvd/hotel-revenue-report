import pg from "pg";
import { DATABASE } from "./env.js";

const { Pool } = pg;

export const db = new Pool({
  connectionString: DATABASE,
});
