import { expect, test } from "@playwright/test";
import { z } from "zod";
import { startOfflineServer } from "./offline-server.ts";

const manifestSchema = z.object({
  icons: z.array(
    z.object({
      src: z.string(),
      sizes: z.string(),
      type: z.string(),
      purpose: z.string().default("any"),
    }),
  ),
});

for (const location of ["root", "path prefix"] as const) {
  test(`home-screen PNG icons work online and offline at the ${location}`, async ({
    page,
    context,
    request,
  }) => {
    const server =
      location === "path prefix" ? await startOfflineServer() : null;
    const url = server?.url ?? "http://127.0.0.1:4175/";
    try {
      await page.goto(url);
      const manifestHref = await page
        .locator('link[rel="manifest"]')
        .getAttribute("href");
      expect(manifestHref).toBeTruthy();
      const manifestUrl = new URL(manifestHref ?? "", url);
      const response = await request.get(manifestUrl.href);
      expect(response.ok()).toBe(true);
      const manifest = manifestSchema.parse(await response.json());
      const icons: { url: string; size: number }[] = [];
      for (const [size, purpose] of [
        [192, "any"],
        [512, "any"],
        [512, "maskable"],
      ] as const) {
        const icon = manifest.icons.find(
          (icon) =>
            icon.sizes === `${size}x${size}` &&
            icon.type === "image/png" &&
            icon.purpose.split(" ").includes(purpose),
        );
        expect(icon, `${size}px ${purpose} home-screen icon`).toBeDefined();
        const iconUrl = new URL(icon?.src ?? "", manifestUrl).href;
        expect(iconUrl.startsWith(url)).toBe(true);
        icons.push({ url: iconUrl, size });
      }
      const appleHref = await page
        .locator('link[rel="apple-touch-icon"]')
        .getAttribute("href");
      expect(appleHref).toBeTruthy();
      const appleUrl = new URL(appleHref ?? "", url).href;
      expect(appleUrl.startsWith(url)).toBe(true);
      icons.push({ url: appleUrl, size: 180 });

      await expect(
        page.getByText("Offline practice is ready on this browser.", {
          exact: true,
        }),
      ).toBeVisible();
      await page.reload(); // Let the installed worker control this page.

      for (const offline of [false, true]) {
        await context.setOffline(offline);
        for (const icon of icons) {
          const image = await page.evaluate(async ({ url }) => {
            const response = await fetch(url);
            const bitmap = await createImageBitmap(await response.blob());
            const image = {
              ok: response.ok,
              type: response.headers.get("content-type"),
              width: bitmap.width,
              height: bitmap.height,
            };
            bitmap.close();
            return image;
          }, icon);
          expect(image).toEqual({
            ok: true,
            type: "image/png",
            width: icon.size,
            height: icon.size,
          });
        }
      }
    } finally {
      await context.setOffline(false);
      await server?.close();
    }
  });
}
