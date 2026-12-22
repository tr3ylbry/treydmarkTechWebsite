import { expect, test } from "@playwright/test";

const enabled = process.env.TREYDMARK_LABS_RELEASE === "enabled" &&
  (!process.env.VERCEL || process.env.VERCEL_ENV === "production");

const studies = [
  ["/labs/home-digital-twin", "https://house.treydmarktech.com/demo/"],
  ["/labs/astronauts-vs-aliens", "https://expedition.treydmarktech.com/expedition/rc.4/?from=labs"],
  ["/labs/treydmark-trivia", "https://trivia.treydmarktech.com/labs/trivia/v1.0.0-rc.2/"],
] as const;

test("Labs discovery and server-rendered content follow the release switch", async ({ request }) => {
  const home = await (await request.get("/")).text();
  expect(home.includes('href="/labs"')).toBe(enabled);
  const list = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/labs", ...studies.map(([url]) => url)]) {
    expect(list.includes(`<loc>https://www.treydmarktech.com${path}</loc>`)).toBe(enabled);
    const response = await request.get(path);
    expect(response.status()).toBe(enabled ? 200 : 404);
    const body = await response.text();
    if (enabled) {
      expect(body).toContain(`rel="canonical" href="https://www.treydmarktech.com${path}"`);
      for (const [detail, launch] of studies) {
        if (path === "/labs" || path === detail) expect(body).toContain(`href="${launch}"`);
      }
    } else {
      for (const payload of [body, await (await request.get(path, { headers: { RSC: "1" } })).text()]) {
        expect(payload).not.toMatch(/Canyon House|\/labs\/images\/|(house|trivia|expedition)\.treydmarktech\.com/);
      }
    }
  }
});

test("only approved screenshots can be read, never the runtime or private drafts", async ({ request }) => {
  for (const name of ["canyon-house", "room-study", "the-nest", "trivia-rc2"]) {
    for (const suffix of ["", "-mobile"]) {
      const r = await request.get(`/labs/images/${name}${suffix}.jpg`);
      expect(r.status()).toBe(enabled ? 200 : 404);
      if (enabled) expect(r.headers()["content-type"]).toContain("image/jpeg");
    }
  }
  for (const path of ["/labs/images/trivia-recovered.webp", "/labs/cluelab", "/demo/view.js",
    "/labs/trivia/v1.0.0-rc.2/index.html", "/expedition/rc.4/index.html", "/status.json"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});
