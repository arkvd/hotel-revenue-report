import { db } from "./config/db.ts";
import * as fs from "fs";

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

const chosenYear = 2016;
const responses = await Promise.all([
  getCancellationRate(),
  getMonthlyRoomRevenue(chosenYear),
  getMonthlyLostRevenue(chosenYear),
]);
db.end();

const [cancelRates, monthlyRevenue, lostRevenue] = responses;

const byCancel = [...cancelRates].sort(
  (a, b) => Number(b.cancel_rate) - Number(a.cancel_rate),
);
const highCancel = byCancel[0];
const lowCancel = byCancel[byCancel.length - 1];
const cancelRatio = (
  Number(highCancel.cancel_rate) / Number(lowCancel.cancel_rate)
).toFixed(1);

const highestRev = monthlyRevenue[0];
const lowestRev = monthlyRevenue[monthlyRevenue.length - 1];
const revRatio = (
  Number(highestRev.room_revenue) / Number(lowestRev.room_revenue)
).toFixed(1);

const mostLost = lostRevenue[0];
const byLostShare = [...lostRevenue].sort(
  (a, b) => Number(b.lost_vs_earned_pct) - Number(a.lost_vs_earned_pct),
);
const [topShare, secondShare] = byLostShare;

function renderTable(rows: Record<string, unknown>[]) {
  if (rows.length === 0) return "<p>No data</p>";
  const headers = Object.keys(rows[0]!);

  return `
    <table>
      <tr>
        ${headers.map((key) => `<th>${key}</th>`).join("")}
      </tr>
      ${rows
        .map(
          (row) =>
            `<tr>${Object.values(row)
              .map((value) => `<td>${value}</td>`)
              .join("")}</tr>`,
        )
        .join("")}
    </table>
  `;
}

const html = `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="utf-8">
      <title>Hotel Revenue Report — ${chosenYear}</title>
      <style>
        body {
          font-family: -apple-system, "Segoe UI", Roboto, sans-serif;
          max-width: 820px;
          margin: 40px auto;
          padding: 0 20px;
          color: #1f2328;
          line-height: 1.5;
        }
        h1 { font-size: 26px; margin-bottom: 4px; }
        h2 { font-size: 18px; margin-top: 36px; border-bottom: 1px solid #d0d7de; padding-bottom: 6px; }
        .subtitle { color: #656d76; margin-top: 0; }
        table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 14px; }
        th, td { padding: 8px 12px; border-bottom: 1px solid #e5e7eb; text-align: left; }
        th { background: #f6f8fa; font-weight: 600; }
        td { font-variant-numeric: tabular-nums; }
        .note { background: #f6f8fa; border-left: 4px solid #8c959f; padding: 12px 16px; margin: 24px 0; }
      </style>
    </head>
    <body>
      <h1>Hotel Revenue Report — ${chosenYear}</h1>
      <p class="subtitle">
        Two hotels in Portugal (City and Resort), bookings from July 2015 to August 2017.
        Monthly figures use ${chosenYear}, the only full year in the data. Amounts in euros.
      </p>

      <h2>Cancellation Rate Per Hotel</h2>
      ${renderTable(cancelRates)}
      <p class="note">
        ${highCancel.hotel} cancels ${highCancel.cancel_rate}% of bookings, about ${cancelRatio} times ${lowCancel.hotel}'s ${lowCancel.cancel_rate}%. If ${highCancel.hotel}'s rooms are being held and then released this often, it's worth looking at its deposit and overbooking rules first.
      </p>

      <h2>Monthly Room Revenue of ${chosenYear}</h2>
      ${renderTable(monthlyRevenue)}
      <p class="note">
        ${highestRev.month} earned about ${revRatio} times what ${lowestRev.month} did in ${chosenYear}. ${lowestRev.month} is the month to plan around: maintenance, promotions, or lighter staffing.
      </p>

      <h2>Monthly Lost Revenue of ${chosenYear}</h2>
      ${renderTable(lostRevenue)}
      <p class="note">
        ${mostLost.month} loses the most money to cancellations, but ${topShare.month} (${topShare.lost_vs_earned_pct}%) and ${secondShare.month} (${secondShare.lost_vs_earned_pct}%) lose the biggest share of what they earn. Stricter cancellation terms in the off-season could protect more revenue than in the summer.
      </p>

    </body>
  </html>
`;

const outPath = new URL("../report.html", import.meta.url);
fs.writeFileSync(outPath, html, "utf-8");
