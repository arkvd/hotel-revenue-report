CREATE OR REPLACE FUNCTION get_cancellation_rate()
RETURNS TABLE(hotel text, cancel_rate decimal)
AS $$
  SELECT
    hotel,
    ROUND((COUNT(is_canceled) FILTER (WHERE is_canceled = true) / COUNT(*)::NUMERIC) * 100, 1) as cancel_rate
  FROM bookings
  GROUP BY hotel;
$$ LANGUAGE SQL;
SELECT * FROM get_cancellation_rate();


CREATE OR REPLACE FUNCTION get_monthly_room_revenue(p_year int)
RETURNS TABLE(month text, room_revenue decimal)
AS $$
  SELECT
   arrival_date_month AS month,
   SUM(adr * (stays_in_weekend_nights + stays_in_week_nights)) AS room_revenue
  FROM bookings
  WHERE is_canceled = false AND arrival_date_year = p_year
  GROUP BY arrival_date_month
  ORDER BY room_revenue DESC;
$$ LANGUAGE SQL;
SELECT * FROM get_monthly_room_revenue(2016);


CREATE OR REPLACE FUNCTION get_monthly_lost_revenue(p_year int)
RETURNS TABLE(month text, lost_revenue decimal, room_revenue decimal, lost_vs_earned_pct decimal)
AS $$
  WITH monthly_revenue AS (
    SELECT
      arrival_date_month AS month,
      SUM(adr * (stays_in_weekend_nights + stays_in_week_nights)) FILTER (WHERE is_canceled = true) AS lost_revenue,
      SUM(adr * (stays_in_weekend_nights + stays_in_week_nights)) FILTER (WHERE is_canceled = false) AS room_revenue
    FROM bookings
    WHERE arrival_date_year = p_year
    GROUP BY arrival_date_month
  )
  SELECT
    month,
    lost_revenue,
    room_revenue,
    ROUND( (lost_revenue / room_revenue) * 100, 1 ) AS lost_vs_earned_pct
  FROM monthly_revenue
  ORDER BY lost_revenue DESC;
$$ LANGUAGE SQL;
SELECT * FROM get_monthly_lost_revenue(2016);


CREATE OR REPLACE FUNCTION get_data_quality()
RETURNS TABLE(metric text, total_count int)
AS $$
  SELECT
    'ADR Negative' as metric,
    count(*) as total_count
  FROM bookings
  WHERE adr < 0.0
  UNION ALL
  SELECT
    'ADR Zero' as metric,
    count(*) as total_count
  FROM bookings
  WHERE adr = 0.0
  UNION ALL
  SELECT
    'Children missing',
    count(*) as total_count
  FROM bookings
  WHERE children IS NULL
  UNION ALL
  SELECT
    'Raw rows',
    count(*) as total_count
  FROM raw_bookings
  UNION ALL
  SELECT
    'Clean rows',
    count(*) as total_count
  FROM bookings
$$ LANGUAGE SQL;
SELECT * FROM get_data_quality();
