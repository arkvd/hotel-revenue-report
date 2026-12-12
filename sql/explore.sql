SELECT hotel, ROUND((COUNT(is_canceled) FILTER (WHERE is_canceled = '1') / COUNT(*)::NUMERIC) * 100, 1) as cancel_rate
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
