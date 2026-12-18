import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

function readEnvLocal(): Record<string, string> {
  const raw = fs.readFileSync(path.join(process.cwd(), ".env.local"), "utf-8");
  const out: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq > 0) {
      out[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
    }
  }
  return out;
}

test.describe("Redesigned Portfolio & Studio Verification", () => {
  test("Single-scroll portfolio removals, unified container, separate detail pages, and zero overflow", async ({
    page,
    request,
  }) => {
    const snapRes = await request.get("/api/portfolio");
    const liveSnap = (await snapRes.json()) as {
      projects: { slug: string }[];
      contact: { email: string; otherLinks: { platform: string; logoUrl: string }[] };
    };
    const firstProjSlug = liveSnap.projects[0]?.slug;
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("response", (res) => {
      if (res.status() >= 400 && !res.url().includes("/api/cms")) {
        errors.push(`HTTP ${res.status()} on ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page).toHaveTitle("Sabarivasan || Applied AI engineer");
    await expect(page.locator("footer").getByText("Applied AI engineer")).toBeVisible();
    await expect(page.locator("footer").getByText(/Building intelligence into applications/i)).toHaveCount(0);

    // Verify separate Intro gate is completely removed and new AI Dispatch widget renders
    await expect(page.getByRole("button", { name: "Skip Intro" })).toHaveCount(0);
    await expect(page.getByTestId("ai-editorial-dispatch").first()).toBeVisible();
    await expect(page.locator("#home").getByText(/^#LLMs$/)).toHaveCount(0);
    const pulseRes = await request.get("/api/ai-pulse");
    expect(pulseRes.status()).toBe(200);
    const pulseData = (await pulseRes.json()) as { items: unknown[] };
    expect(pulseData.items.length).toBeGreaterThan(0);

    // Verify top nav order (Home -> Projects -> Skills -> About -> Contact) & complete removal of Case Studies
    const navLinks = await page.locator("header nav a").allInnerTexts();
    expect(navLinks).toEqual(["Home", "Projects", "Skills", "About", "Contact"]);
    expect(navLinks).not.toContain("Case Studies");
    await expect(page.getByText(/Case Study/i)).toHaveCount(0);

    // Verify removals (No Currently in the Lab, no Availability, no Send Message form)
    await expect(page.getByText(/CURRENTLY IN THE LAB/i)).toHaveCount(0);
    await expect(page.getByText(/Open to applied AI engineering/i)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Send Message" })).toHaveCount(0);

    // Verify 5 sections exist in exact vertical DOM order: Home -> Projects -> Skills -> About -> Contact
    for (const id of ["home", "projects", "skills", "about", "contact"]) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    const orderOk = await page.evaluate(() => {
      const ids = ["home", "projects", "skills", "about", "contact"];
      const tops = ids.map((id) => {
        const el = document.getElementById(id)!;
        return el.getBoundingClientRect().top + window.scrollY;
      });
      return tops.every((v, i) => i === 0 || v > tops[i - 1]);
    });
    expect(orderOk).toBe(true);

    // Verify Hero quick links (Explore Work, direct Resume PDF link, GitHub, LinkedIn)
    await expect(page.locator("#home").getByRole("link", { name: /Explore Work/i }).first()).toBeVisible();
    const homeResume = page.locator("#home").getByRole("link", { name: /Resume/i }).first();
    await expect(homeResume).toBeVisible();
    await expect(homeResume).toHaveAttribute("target", "_blank");
    const resumeHref = await homeResume.getAttribute("href");
    expect(resumeHref).toContain(".pdf");
    if (resumeHref) {
      const pdfRes = await request.get(resumeHref);
      expect(pdfRes.status()).toBe(200);
    }
    await expect(page.locator("#home").getByRole("link", { name: /GitHub/i }).first()).toBeVisible();
    await expect(page.locator("#home").getByRole("link", { name: /LinkedIn/i }).first()).toBeVisible();

    // Verify Editorial Monograph About section & direct Resume PDF link (no modal)
    await expect(page.locator("#about").getByText(/Background & Credentials/i)).toBeVisible();
    await expect(page.locator("#about").getByText(/Engineering Philosophy/i)).toBeVisible();
    const aboutResume = page.locator("#about").getByRole("link", { name: /Resume/i }).first();
    await expect(aboutResume).toBeVisible();
    await expect(aboutResume).toHaveAttribute("target", "_blank");
    await expect(page.getByRole("dialog", { name: "Resume Summary" })).toHaveCount(0);

    // Verify Skills uses vertical window scroll to drive horizontal track (zero manual arrows/scrollbars)
    await expect(page.getByRole("button", { name: "Scroll skills right" })).toHaveCount(0);
    const skillsTrack = page.getByTestId("skills-horizontal-track");
    await expect(skillsTrack).toBeVisible();
    await page.locator("#skills").scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(450);
    const trackTranslated = await skillsTrack.evaluate((el) => {
      const inner = el.firstElementChild as HTMLElement | null;
      return inner ? getComputedStyle(inner).transform !== "none" : false;
    });
    expect(trackTranslated).toBe(true);

    // Verify Projects left aside has portrait only (no project index list) and <= 4 featured projects (0 case studies)
    await page.locator("#projects").scrollIntoViewIfNeeded();
    await expect(page.locator("#projects aside ul")).toHaveCount(0);
    await expect(page.locator("#projects").getByText("GUARDIAN AI").first()).toBeVisible();
    const mainProjCount = await page.locator("#projects").getByRole("link", { name: "Open Project" }).count();
    expect(mainProjCount).toBeLessThanOrEqual(4);
    expect(mainProjCount).toBeGreaterThan(0);

    // Click View All Projects -> opens dedicated /projects page in same window (no Case Studies tab)
    await page.locator("#projects").getByRole("link", { name: /View All Projects/i }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole("heading", { name: "Projects Directory" })).toBeVisible();
    await expect(page.getByRole("tab", { name: /All Case Studies/i })).toHaveCount(0);
    await page.goto("/");
    const skipAgain = page.getByRole("button", { name: "Skip Intro" });
    if (await skipAgain.isVisible().catch(() => false)) await skipAgain.click();

    // Verify Contact & Footer email + configured social links and logos
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expect(page.locator("#contact").getByText(liveSnap.contact.email)).toBeVisible();
    await expect(page.locator("footer").getByText(liveSnap.contact.email)).toBeVisible();
    for (const lnk of liveSnap.contact.otherLinks) {
      await expect(page.locator("#contact").getByText(lnk.platform).first()).toBeVisible();
      if (lnk.logoUrl) {
        await expect(page.locator("footer").getByAltText(`${lnk.platform} logo`).first()).toBeVisible();
      }
    }

    // Capture desktop screenshots (Hero default, Hero hover morph, About dossier)
    fs.mkdirSync(path.join(process.cwd(), "test-results"), { recursive: true });
    await page.locator("#home").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    await page.screenshot({ path: "test-results/redesigned-home-1440.png" });

    // Hover cyberpunk nameplate -> smooth crisp transform to "APPLIED AI ENGINEER" (zero stuck digits)
    const nameplate = page.locator('#home h1 [role="button"]');
    await nameplate.hover();
    await page.waitForTimeout(450);
    await expect(nameplate).toContainText(/APPLIED AI ENGINEER/i);
    await page.mouse.move(10, 10);
    await page.waitForTimeout(400);

    await page.locator("#about").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    await page.screenshot({ path: "test-results/redesigned-about-1440.png" });

    // Check separate Project Blueprint page and verify /case-studies route is removed (404)
    const overflowRoutes = ["/", "/projects"];
    if (firstProjSlug) {
      await page.goto(`/projects/${firstProjSlug}`);
      await expect(page.getByText(/System Architecture & Build/i)).toBeVisible();
      await page.waitForTimeout(250);
      await page.screenshot({ path: "test-results/redesigned-project-detail-1440.png" });
      overflowRoutes.push(`/projects/${firstProjSlug}`);
    }
    const csRes = await request.get("/case-studies");
    expect(csRes.status()).toBe(404);

    // Mobile & Tablet distinct views + zero overflow
    for (const vp of [
      { width: 390, height: 844 },
      { width: 320, height: 640 },
      { width: 820, height: 1180 },
    ]) {
      await page.setViewportSize(vp);
      for (const r of overflowRoutes) {
        await page.goto(r);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow, `Overflow at ${vp.width}px on ${r}`).toBe(false);
      }
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    // Verify /llms.txt AI SEO route works cleanly
    const llmsRes = await request.get("/llms.txt");
    expect(llmsRes.status()).toBe(200);
    expect(await llmsRes.text()).toContain("SABARIVASAN");

    // Verify mobile hero puts large Name + Role cleanly BELOW portrait (not overlapping face/chest)
    await expect(page.getByTestId("mobile-hero-identity")).toBeVisible();
    await expect(page.getByTestId("mobile-hero-identity").getByText("SABARIVASAN")).toBeVisible();
    await expect(page.getByTestId("mobile-hero-identity").getByText(/Applied AI engineer/i)).toBeVisible();
    const mobPosOk = await page.evaluate(() => {
      const img = document.querySelector('#home .md\\:hidden img');
      const id = document.querySelector('[data-testid="mobile-hero-identity"]');
      if (!img || !id) return false;
      const ir = img.getBoundingClientRect();
      const dr = id.getBoundingClientRect();
      return ir.bottom <= dr.top + 12;
    });
    expect(mobPosOk).toBe(true);
    // Mobile view keeps Hamburger top nav ONLY (bottom dock completely removed)
    const burgerBtn = page.getByRole("button", { name: "Toggle navigation menu" });
    await expect(burgerBtn).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Mobile quick navigation" })).toHaveCount(0);
    await burgerBtn.click();
    await expect(page.getByRole("navigation", { name: "Mobile top navigation" })).toBeVisible();
    await burgerBtn.click();
    // Verify mobile rule: ONLY Home and Contact show portrait photos on mobile (none in Projects, Skills, About)
    const mobPortraits = await page.evaluate(() => {
      const check = (sel: string) =>
        Array.from(document.querySelectorAll(`${sel} img`)).filter(
          (img) => (img as HTMLElement).offsetParent !== null && img.getAttribute("src")?.includes("/photos/")
        ).length;
      return {
        home: check("#home"),
        projects: check("#projects"),
        skills: check("#skills"),
        about: check("#about"),
        contact: check("#contact"),
      };
    });
    expect(mobPortraits).toEqual({ home: 1, projects: 0, skills: 0, about: 0, contact: 1 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: "test-results/redesigned-home-390.png" });

    // Mobile Skills open-canvas slow marquee + zero boxy container
    await page.locator("#skills").scrollIntoViewIfNeeded();
    await expect(page.locator("#skills .mobile-marquee-left")).toBeVisible();
    await page.waitForTimeout(250);
    await page.screenshot({ path: "test-results/redesigned-skills-390.png" });

    expect(errors).toEqual([]);
  });

  test("Redesigned Studio: exact 1:1 preview, custom skill category, and instant publish without refresh", async ({
    browser,
    request,
  }) => {
    const unauth = await request.get("/api/cms/snapshot");
    expect(unauth.status()).toBe(401);

    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const publicPage = await context.newPage();
    await publicPage.goto("/");
    const skipBtn = publicPage.getByRole("button", { name: "Skip Intro" });
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
    }

    // Confirm removed keyboard shortcut does NOT expose or open Studio on public site
    const studioPage = await context.newPage();
    await studioPage.goto("/");
    await studioPage.waitForTimeout(450);
    await studioPage.locator("#home").click({ position: { x: 80, y: 140 } });
    await studioPage.keyboard.press("Alt+Shift+KeyS");
    await expect(studioPage).toHaveURL(/\/$/);

    // Navigate directly to dedicated local Studio login URL (started via `npm run studio`)
    await studioPage.goto("/studio/login");
    await expect(studioPage).toHaveURL(/\/studio\/login/);

    const env = readEnvLocal();
    await studioPage.getByLabel("Admin Email").fill(env.ADMIN_EMAIL);
    await studioPage.getByLabel("Password").fill(env.ADMIN_PASSWORD);
    await studioPage.getByRole("button", { name: "Sign In to Studio" }).click();
    await expect(studioPage).toHaveURL(/\/studio$/);

    // Verify Equal 50/50 Left & Right Split (Editor Left, Preview Simulator Right)
    const previewBox = await studioPage.getByTestId("studio-preview-region").boundingBox();
    const editorBox = await studioPage.getByTestId("studio-editor-region").boundingBox();
    expect(
      Boolean(
        previewBox &&
          editorBox &&
          editorBox.x + editorBox.width <= previewBox.x + 24 &&
          Math.abs(editorBox.width - previewBox.width) <= 24
      )
    ).toBe(true);

    // Verify 1:1 Live Preview iframe loads & Dual Studio Theme works cleanly (Dark + Light)
    const previewFrame = studioPage.frameLocator('iframe[title="Live Portfolio Preview"]');
    await expect(previewFrame.locator("#home h1")).toBeVisible({ timeout: 15000 });
    await studioPage.waitForTimeout(300);
    await studioPage.screenshot({ path: "test-results/redesigned-studio-dark-1440.png" });

    // Switch to Studio Light Mode & verify attribute + capture screenshot
    await studioPage.waitForTimeout(250);
    await studioPage.getByRole("button", { name: "Toggle Studio Dark or Light theme" }).click();
    await expect(studioPage.locator("#studio-os-root")).toHaveAttribute("data-studio-theme", "light");
    await studioPage.waitForTimeout(250);
    await studioPage.screenshot({ path: "test-results/redesigned-studio-light-1440.png" });
    // Switch back to dark cleanly
    await studioPage.getByRole("button", { name: "Toggle Studio Dark or Light theme" }).click();

    await studioPage
      .getByRole("navigation", { name: "Studio navigation" })
      .getByRole("button", { name: /Projects/i })
      .click();
    await expect(studioPage.getByText(/Main Site Slots: \d+ \/ 4/)).toBeVisible();
    await expect(studioPage.getByText(/Project Domains & Categories/i)).toBeVisible();
    await expect(studioPage.getByText(/Project Banner Image/i)).toBeVisible();
    await expect(studioPage.getByRole("button", { name: /^Case Studies \(/i })).toHaveCount(0);

    // Add a custom skill category & skill in Studio
    await studioPage
      .getByRole("navigation", { name: "Studio navigation" })
      .getByRole("button", { name: /^Skills/i })
      .click();
    await studioPage.getByLabel("Skill Name").fill("__E2E_TempSkill__");
    await studioPage.getByLabel(/Category/i).fill("Agent Orchestration");
    await studioPage.getByRole("button", { name: "Save Skill to Draft" }).click();
    await expect(studioPage.getByText(/Saved "__E2E_TempSkill__"/i).first()).toBeVisible();

    // Launch & Publish Live -> publicPage should update automatically WITHOUT reload!
    await studioPage.getByRole("button", { name: /Launch & Publish Live/i }).click();
    await expect(studioPage.getByText(/updated automatically/i).first()).toBeVisible();

    // Check publicPage WITHOUT calling publicPage.reload()!
    await expect(publicPage.locator("#skills").getByText("Agent Orchestration").first()).toBeVisible({
      timeout: 8000,
    });
    await expect(publicPage.locator("#skills").getByText("__E2E_TempSkill__").first()).toBeVisible();

    // Delete the test skill & verify it disappears permanently (does NOT reappear)
    const testRow = studioPage.locator('[data-skill-row="__E2E_TempSkill__"]').first();
    await testRow.getByRole("button", { name: "Delete" }).click();
    await expect(studioPage.locator('[data-skill-row="__E2E_TempSkill__"]')).toHaveCount(0);

    await studioPage.getByRole("button", { name: /Launch & Publish Live/i }).click();
    await expect(studioPage.getByText(/updated automatically/i).first()).toBeVisible();
    await expect(publicPage.locator("#skills").getByText("__E2E_TempSkill__")).toHaveCount(0, {
      timeout: 8000,
    });

    // Verify Identity removes Home tagline, Nav & AI Feed has SEO/AI-SEO & AI sources (no Search Preview), and Edit buttons exist across Experience/Contact/Media
    await studioPage.getByRole("navigation", { name: "Studio navigation" }).getByRole("button", { name: /Identity/i }).click();
    await expect(studioPage.getByText(/Home One-Liner \(Tagline\)/i)).toHaveCount(0);

    await studioPage.getByRole("navigation", { name: "Studio navigation" }).getByRole("button", { name: /Nav & AI Feed/i }).click();
    await expect(studioPage.getByText(/Browser Tab & Search Preview/i)).toHaveCount(0);
    await expect(studioPage.getByText(/Search Query Filter/i)).toHaveCount(0);
    await expect(studioPage.getByText(/SEO \+ AEO & GEO \(AI SEO\)/i)).toBeVisible();
    await expect(studioPage.getByText(/Live Tech News, AI Motivation Quotes & AI Taglines/i)).toBeVisible();

    await studioPage.getByRole("navigation", { name: "Studio navigation" }).getByRole("button", { name: /Projects/i }).click();
    await expect(studioPage.getByText(/Projects Section Content \(Editable\)/i)).toBeVisible();

    await studioPage.getByRole("navigation", { name: "Studio navigation" }).getByRole("button", { name: /^Skills/i }).click();
    await expect(studioPage.getByText(/Skills Section Heading \(Editable\)/i)).toBeVisible();

    await studioPage.getByRole("navigation", { name: "Studio navigation" }).getByRole("button", { name: /Background/i }).click();
    await expect(studioPage.getByRole("button", { name: "Edit" }).first()).toBeVisible();

    await studioPage.getByRole("navigation", { name: "Studio navigation" }).getByRole("button", { name: /Contact & Links/i }).click();
    await expect(studioPage.getByRole("button", { name: "Edit" }).first()).toBeVisible();

    await studioPage.getByRole("navigation", { name: "Studio navigation" }).getByRole("button", { name: /Media Library/i }).click();
    await expect(studioPage.getByRole("button", { name: "Edit" }).first()).toBeVisible();

    await context.close();
  });
});
