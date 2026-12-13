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
 SUM(adr * (stays_in_weekend_nights + stays_in_week_nights)) as revenue_for_nights
FROM bookings
WHERE is_canceled = false AND arrival_date_year = 2016
GROUP BY arrival_date_year, arrival_date_month
ORDER BY revenue_for_nights DESC;
