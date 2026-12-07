/**
 * Ecoli Automated Production Smoke Test Suite
 * Run against a live server: npm run test:smoke
 */

const BASE = process.env.SMOKE_BASE_URL || "http://localhost:3000";

function assert(cond, msg) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
  console.log(`PASS: ${msg}`);
}

async function main() {
  // 1. Public pages return 200
  for (const path of ["/", "/feed", "/voyage", "/tutor", "/studio", "/sky", "/equations"]) {
    const r = await fetch(`${BASE}${path}`);
    assert(r.status === 200, `GET ${path} -> 200`);
  }

  // 2. Unauthenticated agent & speech APIs return 401
  for (const api of ["/api/tutor", "/api/tutor/sessions", "/api/tutor/memory", "/api/speech/health"]) {
    const r = await fetch(`${BASE}${api}`);
    assert(r.status === 401, `Guest GET ${api} -> 401`);
  }

  // 3. Sign in (or create test account)
  const email = "smoke@ecoli.test";
  const password = "SmokePass123!";
  let loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode: "login", email, password }),
  });
  if (loginRes.status !== 200) {
    loginRes = await fetch(`${BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "signup", name: "Smoke Student", email, password }),
    });
  }
  assert(loginRes.status === 200, "Student auth login/signup -> 200");
  const cookie = (loginRes.headers.get("set-cookie") || "").split(";")[0];
  assert(cookie.startsWith("ecoli_session="), "Session cookie issued");

  // 4. Authenticated memory & speech health APIs return 200
  const memRes = await fetch(`${BASE}/api/tutor/memory`, { headers: { Cookie: cookie } });
  assert(memRes.status === 200, "Authenticated GET /api/tutor/memory -> 200");

  const healthRes = await fetch(`${BASE}/api/speech/health`, { headers: { Cookie: cookie } });
  assert(healthRes.status === 200, "Authenticated GET /api/speech/health -> 200");

  // 5. Auto-detecting multilingual Neural TTS (Urdu, Hindi, English)
  const samples = [
    { label: "Urdu", text: "نیوٹن کا دوسرا قانون بہت آسان ہے", expectVoice: "ur-PK-UzmaNeural" },
    { label: "Hindi", text: "बल बराबर द्रव्यमान गुणा त्वरण", expectVoice: "hi-IN-SwaraNeural" },
    { label: "English", text: "Force equals mass times acceleration.", expectVoice: "en-IN-NeerjaNeural" },
  ];
  for (const s of samples) {
    const r = await fetch(`${BASE}/api/speech/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ lang: "auto", text: s.text }),
    });
    const bytes = (await r.arrayBuffer()).byteLength;
    assert(
      r.status === 200 &&
        (r.headers.get("content-type") || "").startsWith("audio/") &&
        r.headers.get("x-ecoli-tts-voice") === s.expectVoice &&
        bytes > 5000,
      `Auto-TTS ${s.label} -> ${r.headers.get("x-ecoli-tts-voice")} (${bytes} bytes)`
    );
  }

  console.log("\nALL SMOKE TESTS PASSED!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
