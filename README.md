# hotel-revenue-report

A tiny BI project: hotel booking data goes into Postgres, gets cleaned, and SQL stored functions answer three business questions. A TypeScript script then turns the results into one self-contained HTML report.

I built it to practice the kind of reporting work a hotel BI role does: load data, check it, answer real questions with SQL, and make sure the numbers reconcile.

## What the report answers

1. **How often does each hotel cancel?** City Hotel cancels 41.7% of bookings vs 27.8% for Resort Hotel.
2. **Which month is the slowest?** Room revenue by month for 2016. August earned about 6.8x what January did.
3. **How much revenue do cancellations cost each month?** Lost vs earned room revenue per month. October and December lose the biggest share of what they earn.

The report also has a data quality section with the checks below.

## How it works

```
CSV → raw_bookings (all text) → bookings (typed, cleaned) → SQL functions → report.ts → report.html
```

- `raw_bookings` is a straight copy of the CSV, every column as text.
- `bookings` is the clean table: real types, and "NA" values turned into NULL.
- Each business question is a Postgres function (`get_cancellation_rate`, `get_monthly_room_revenue`, `get_monthly_lost_revenue`, `get_data_quality`).
- `src/report.ts` calls the functions and writes `report.html`. The takeaway text is built from the query results, so it stays correct if the data or year changes.

## Data quality checks

- Raw and clean row counts are compared (both 119,390).
- 4 bookings had "NA" for children. They are stored as NULL, not 0.
- 1 booking has a negative daily rate, and 1,959 have a rate of 0.
- The data covers July 2015 to August 2017, so only 2016 has all 12 months. Monthly comparisons use 2016.
- Room revenue = daily rate × nights stayed. Other guest spending isn't in the data.

## Run it yourself

You need Node 22+ and PostgreSQL.

```bash
npm install
createdb hotel
psql -d hotel -f db/schema.sql      # creates the tables, loads the CSV, fills bookings
psql -d hotel -f db/functions.sql   # creates the report functions
```

Create a `.env` file:

```
DATABASE_URL=postgres://localhost/hotel
```

Then generate the report:

```bash
npm run report
```

Open `report.html` in a browser.

To run it on a schedule (for example every Monday morning), a cron job can call `npm run report`.

## Project structure

```
data/hotel_bookings.csv   source data
db/schema.sql             tables, CSV load and cleaning
db/functions.sql          report functions
sql/explore.sql           exploration queries I used before writing the functions
src/report.ts             builds report.html
```

## Dataset

Hotel booking demand data from [Kaggle](https://www.kaggle.com/datasets/jessemostipak/hotel-booking-demand), originally published in:

Nuno Antonio, Ana de Almeida, Luis Nunes. "Hotel booking demand datasets." *Data in Brief*, 2019.

Two hotels in Portugal (a city hotel and a resort hotel). Amounts are in euros.
