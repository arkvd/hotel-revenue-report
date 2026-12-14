import { db } from "./config/db.ts";

async function getCancellationRate() {
  const text = "SELECT * FROM get_cancellation_rate()";
  const response = await db.query(text);
  return response.rows;
}

async function getMonthlyRoomRevenue(year: number) {
  const text = "SELECT * FROM get_monthly_room_revenue($1)";
  const response = await db.query(text, [year]);
  return response.rows;
}

async function getMonthlyLostRevenue(year: number) {
  const text = "SELECT * FROM get_monthly_lost_revenue($1)";
  const response = await db.query(text, [year]);
  return response.rows;
}

const responses = await Promise.all([
  getCancellationRate(),
  getMonthlyRoomRevenue(2016),
  getMonthlyLostRevenue(2016),
]);

responses.forEach((res) => console.table(res));

db.end();
