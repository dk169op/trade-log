export function layout(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)} — Trade Log</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <nav>
    <a href="/" class="logo">Trade Log</a>
    <div class="nav-links">
      <a href="/">Month</a>
      <a href="/week">Week</a>
      <a href="/day">Today</a>
      <span class="nav-divider"></span>
      <a href="/export/excel" class="btn-export">Excel</a>
      <a href="/export/pdf" class="btn-export">PDF</a>
    </div>
  </nav>
  <main>${body}</main>
</body>
</html>`;
}

export function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function profitClass(total: number): string {
  if (total > 0) return "profit-positive";
  if (total < 0) return "profit-negative";
  return "profit-neutral";
}

export function fmtMoney(n: number): string {
  if (n === 0) return "0";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}`;
}
