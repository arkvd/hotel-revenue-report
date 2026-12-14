SELECT
  hotel,
  ROUND((COUNT(is_canceled) FILTER (WHERE is_canceled = '1') / COUNT(*)::NUMERIC) * 100, 1) as cancel_rate
FROM raw_bookings
GROUP BY hotel;

SELECT
    CASE
        WHEN adr::DECIMAL < 0.0 THEN 'negative'
        WHEN adr::DECIMAL = 0.0 THEN 'zero'
        WHEN adr::DECIMAL > 0.0 THEN 'positive'
        ELSE 'null'
    END AS status,
    COUNT(*) AS total_count
FROM raw_bookings
GROUP BY status;

SELECT
 arrival_date_year,
 arrival_date_month,
 SUM(adr * (stays_in_weekend_nights + stays_in_week_nights)) as room_revenue
FROM bookings
WHERE is_canceled = false AND arrival_date_year = 2016
GROUP BY arrival_date_year, arrival_date_month
ORDER BY room_revenue DESC;

WITH monthly_revenue AS (
  SELECT
    arrival_date_month AS month,
    SUM(adr * (stays_in_weekend_nights + stays_in_week_nights)) FILTER (WHERE is_canceled = true AND arrival_date_year = 2016) AS lost_revenue,
    SUM(adr * (stays_in_weekend_nights + stays_in_week_nights)) FILTER (WHERE is_canceled = false AND arrival_date_year = 2016) AS room_revenue
  FROM bookings
  GROUP BY arrival_date_month
)
SELECT
  month,
  lost_revenue,
  room_revenue,
  ROUND( (lost_revenue / room_revenue) * 100, 1 ) AS lost_vs_earned_pct
FROM monthly_revenue
ORDER BY lost_revenue DESC;
