// Сборка «Турбо-Пинг»: склеивает html + css + js и встраивает картинки → src/assets/game-turbo-ping.html
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, "../..");
const rd = (p) => fs.readFileSync(path.join(dir, p), "utf8");
const b64 = (p, mime = "image/jpeg") => `data:${mime};base64,` + fs.readFileSync(p).toString("base64");

const imgs = {
  lugacom: b64(path.join(dir, "lugacom.jpg")),
  byte: b64(path.join(dir, "byte.jpg")),
  pixi: b64(path.join(dir, "pixi.jpg")),
  router: b64(path.join(dir, "router.jpg")),
  poster: b64(path.join(dir, "poster.jpg")),
};

const js = fs
  .readdirSync(path.join(dir, "js"))
  .filter((f) => f.endsWith(".js"))
  .sort()
  .map((f) => rd("js/" + f))
  .join("\n");

const code = `const IMG = ${JSON.stringify(imgs)};\n(function(){\n'use strict';\n${js}\n})();`;
const html = rd("index.html").replace("/*__CSS__*/", () => rd("style.css")).replace("/*__JS__*/", () => code.replace(/<\/script/g, "<\\/script"));
const out = path.join(root, "src/assets/game-turbo-ping.html");
fs.writeFileSync(out, html);
console.log("turbo-ping built:", (html.length / 1024).toFixed(0) + " KB →", path.relative(root, out));
