const ASK_API_URL = "https://ask-sql-iota.vercel.app/api/ask";

const EXAMPLES = [
  "What are the top 5 countries by bookings?",
  "What is the cancellation rate in percent for each deposit type?",
  "How many bookings were there each month in 2016?",
];

export const panelStyles = `
        .ask { border: 1px solid #d0d7de; border-radius: 8px; padding: 16px 20px; margin: 28px 0; }
        .ask h2 { margin-top: 0; border-bottom: 0; padding-bottom: 0; margin-bottom: 4px; }
        .ask p { margin: 4px 0 12px; }
        .ask form { display: flex; gap: 8px; }
        .ask input { flex: 1; min-width: 0; padding: 8px 12px; font: inherit; border: 1px solid #8c959f; border-radius: 6px; }
        .ask button { font: inherit; cursor: pointer; border-radius: 6px; }
        .ask form button { padding: 8px 20px; border: 1px solid #1f2328; background: #1f2328; color: #fff; }
        .ask form button:disabled { opacity: 0.5; cursor: default; }
        .ask-examples { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
        .ask-examples button { padding: 4px 10px; font-size: 13px; border: 1px solid #d0d7de; background: #f6f8fa; color: #1f2328; }
        .ask-answer { overflow-x: auto; }
        .ask-answer pre { background: #f6f8fa; padding: 12px; border-radius: 6px; font-size: 13px; white-space: pre-wrap; }
        .ask-answer summary { cursor: pointer; font-size: 14px; color: #656d76; }
        .ask-small { font-size: 13px; color: #656d76; }
`;

export const panelHtml = `
      <section class="ask">
        <h2>Ask the data</h2>
        <p>Type a question in plain English. An AI model writes the SQL, and the answer comes from the same bookings as this report.</p>
        <form id="ask-form">
          <input id="ask-input" type="text" maxlength="300" required autocomplete="off" aria-label="Your question" placeholder="How many bookings were no-shows?">
          <button id="ask-button" type="submit">Ask</button>
        </form>
        <div class="ask-examples">
          ${EXAMPLES.map((example) => `<button type="button">${example}</button>`).join("")}
        </div>
        <div id="ask-answer" class="ask-answer" aria-live="polite"></div>
        <p class="ask-small">AI can get things wrong, so check the SQL before you rely on a number. Questions are saved to help me improve this.</p>
      </section>
`;

export const panelScript = `
      <script>
        const ASK_API_URL = ${JSON.stringify(ASK_API_URL)};
        const MAX_ROWS = 50;

        const form = document.getElementById("ask-form");
        const input = document.getElementById("ask-input");
        const button = document.getElementById("ask-button");
        const answer = document.getElementById("ask-answer");

        function add(parent, tag, text) {
          const element = document.createElement(tag);
          if (text !== undefined) element.textContent = text;
          parent.appendChild(element);
          return element;
        }

        function showMessage(text) {
          answer.replaceChildren();
          add(answer, "p", text);
        }

        function formatValue(value) {
          if (value === null) return "-";
          if (typeof value === "number") return String(Math.round(value * 10000) / 10000);
          const text = String(value);
          // Dates arrive as "2015-07-01T00:00:00.000Z", so keep only the day.
          return /^\\d{4}-\\d{2}-\\d{2}T/.test(text) ? text.slice(0, 10) : text;
        }

        function showRows(rows, sql) {
          answer.replaceChildren();

          if (rows.length === 0) {
            add(answer, "p", "No bookings match that question.");
          } else {
            const table = add(answer, "table");
            const headerRow = add(table, "tr");
            const columns = Object.keys(rows[0]);
            columns.forEach((column) => add(headerRow, "th", column));

            rows.slice(0, MAX_ROWS).forEach((row) => {
              const tableRow = add(table, "tr");
              columns.forEach((column) => add(tableRow, "td", formatValue(row[column])));
            });

            if (rows.length > MAX_ROWS) {
              add(answer, "p", "Showing the first " + MAX_ROWS + " of " + rows.length + " rows.");
            }
          }

          if (sql) {
            const details = add(answer, "details");
            add(details, "summary", "Show the SQL");
            add(details, "pre", sql);
          }
        }

        async function askQuestion(question) {
          button.disabled = true;
          showMessage("Thinking...");

          try {
            const response = await fetch(ASK_API_URL, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ question: question }),
            });

            if (response.ok) {
              const data = await response.json();
              showRows(data.answer, data.sql);
            } else if (response.status === 400) {
              showMessage("I can't answer that one. Try a question about the bookings, like dates, countries, prices or cancellations.");
            } else {
              showMessage("That didn't work. Try asking it in a different way.");
            }
          } catch {
            showMessage("Couldn't get an answer right now. Wait a minute and try again.");
          } finally {
            button.disabled = false;
          }
        }

        form.addEventListener("submit", (event) => {
          event.preventDefault();
          const question = input.value.trim();
          if (question && !button.disabled) askQuestion(question);
        });

        document.querySelectorAll(".ask-examples button").forEach((example) => {
          example.addEventListener("click", () => {
            if (button.disabled) return;
            input.value = example.textContent;
            askQuestion(example.textContent);
          });
        });
      </script>
`;
