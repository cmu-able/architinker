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

test("home-screen artwork reaches every edge without a border", async ({
  page,
  request,
}) => {
  await page.goto("http://127.0.0.1:4175/");
  const manifestHref = await page
    .locator('link[rel="manifest"]')
    .getAttribute("href");
  const response = await request.get(
    new URL(manifestHref ?? "", page.url()).href,
  );
  const manifest = manifestSchema.parse(await response.json());
  const appleHref = await page
    .locator('link[rel="apple-touch-icon"]')
    .getAttribute("href");
  expect(appleHref).toBeTruthy();
  const sources = [
    ...manifest.icons
      .filter((icon) => icon.type === "image/png")
      .map((icon) => icon.src),
    appleHref ?? "",
  ];
  for (const source of sources) {
    const pixels = await page.evaluate(async (url) => {
      const response = await fetch(url);
      const bitmap = await createImageBitmap(await response.blob());
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Cannot inspect home-screen icon pixels.");
      context.drawImage(bitmap, 0, 0);
      const middle = Math.floor(bitmap.width / 2);
      const last = bitmap.width - 1;
      // This artwork's gradient fills all four edge midpoints in the source SVG.
      const edges: readonly (readonly [number, number])[] = [
        [middle, 0],
        [middle, last],
        [0, middle],
        [last, middle],
      ];
      const pixels = edges.map(([x, y]) => [
        ...context.getImageData(x, y, 1, 1).data,
      ]);
      bitmap.close();
      return pixels;
    }, new URL(source, page.url()).href);
    for (const pixel of pixels) {
      expect(pixel[3], `${source} has no transparent padding`).toBe(255);
      expect(pixel.slice(0, 3), `${source} has no white padding`).not.toEqual([
        255, 255, 255,
      ]);
    }
  }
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
