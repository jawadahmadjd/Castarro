// electron-builder afterPack hook: ad-hoc code signing for macOS builds.
//
// Without an Apple Developer ID the app would be left with a broken signature (electron-builder
// edits the bundle after Electron signed it), and macOS reports such a download as "damaged".
// An ad-hoc signature is valid, so the app opens after the one-time "Open Anyway" approval.
// When a Developer ID is configured later, electron-builder signs over this as usual.
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

function isMachO(file) {
  let fd;
  try {
    fd = fs.openSync(file, "r");
    const header = Buffer.alloc(4);
    if (fs.readSync(fd, header, 0, 4, 0) < 4) return false;
    const magic = header.readUInt32BE(0);
    return [0xfeedface, 0xfeedfacf, 0xcefaedfe, 0xcffaedfe, 0xcafebabe].includes(magic);
  } catch (_error) {
    return false;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile() && isMachO(full)) out.push(full);
  }
  return out;
}

function sign(target, extra = []) {
  execFileSync("codesign", ["--force", "--sign", "-", ...extra, target], { stdio: "inherit" });
}

exports.default = async function macAfterPack(context) {
  if (context.electronPlatformName !== "darwin") return;
  if (process.platform !== "darwin") {
    console.warn("[mac_after_pack] not on macOS: skipping ad-hoc signing");
    return;
  }
  const appName = `${context.packager.appInfo.productFilename}.app`;
  const appPath = path.join(context.appOutDir, appName);
  const resources = path.join(appPath, "Contents", "Resources");

  // Bundled Python and FFmpeg live in Resources, which --deep does not reach: sign them first.
  const tools = ["python", "ffmpeg"]
    .map((name) => path.join(resources, name))
    .filter((dir) => fs.existsSync(dir))
    .flatMap((dir) => walk(dir));
  for (const file of tools) sign(file);

  sign(appPath, ["--deep"]);
  execFileSync("codesign", ["--verify", "--deep", "--strict", appPath], { stdio: "inherit" });
  console.log(`[mac_after_pack] ad-hoc signed ${appName} (${tools.length} bundled binaries)`);
};
