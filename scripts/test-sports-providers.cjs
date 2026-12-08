const fs = require("fs");

function getKey(name) {
  const line = fs.readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .find(x => x.trim().startsWith(name + "="));

  return line
    ? line.split("=").slice(1).join("=").trim().replace(/^["']|["']$/g, "")
    : "";
}

async function test(name, url, headers, countFn) {
  try {
    const response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(15000)
    });

    const data = await response.json();
    const count = countFn(data);
    const errors = data.errors && Object.keys(data.errors).length;

    console.log("\n" + name);
    console.log("HTTP:", response.status);
    console.log("Records:", count);
    console.log("Remaining:", response.headers.get("x-requests-remaining") || "Not reported");
    console.log("Status:", response.ok && !errors && count > 0 ? "DATA OK" : "CHECK REQUIRED");
   if (errors) console.log("API errors:", JSON.stringify(data.errors));
  } catch (error) {
    console.log("\n" + name + ": CONNECTION FAILED (" + error.name + ")");
  }
}

(async () => {
  await test(
    "API-FOOTBALL",
    "https://v3.football.api-sports.io/status",
    { "x-apisports-key": getKey("FOOTBALL_ODDS_API_KEY") },
    data => data.response?.requests ? 1 : 0
  );

  await test(
    "SPORTMONKS",
    "https://api.sportmonks.com/v3/football/leagues?per_page=5&api_token=" + encodeURIComponent(getKey("SPORTMONKS_API_KEY")),
    {},
    data => Array.isArray(data.data) ? data.data.length : 0
  );

  await test(
    "THE ODDS API",
    "https://api.the-odds-api.com/v4/sports/?apiKey=" + encodeURIComponent(getKey("ODDS_API_KEY")),
    {},
    data => Array.isArray(data) ? data.length : 0
  );
})();