import re
import shutil
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
BOOT_SCRIPT = "scripts/linux/castarro-boot.sh"


def read(relative_path: str) -> str:
    return (ROOT / relative_path).read_text(encoding="utf-8-sig")


def start_backend_env_keys(main: str) -> set[str]:
    start_backend = main.split("function startBackend(", 1)[1].split("function stopBackend()", 1)[0]
    env_block = start_backend.split("const env = {", 1)[1].split("};", 1)[0]
    keys = set(re.findall(r"^\s*([A-Z][A-Z0-9_]+):", env_block, re.MULTILINE))
    keys |= set(re.findall(r"env\.([A-Z][A-Z0-9_]+) =", start_backend))
    return keys


def test_boot_script_starts_backend_like_desktop_app():
    main = read("desktop/main.js")
    script = read(BOOT_SCRIPT)

    keys = start_backend_env_keys(main)
    assert {"STREAM_UI_PORT", "STREAM_APP_DATA_DIR", "PYTHONPATH"} <= keys
    missing = sorted(key for key in keys if f'"{key}=' not in script)
    assert not missing, f"castarro-boot.sh does not set backend env vars that main.js sets: {missing}"

    write_info = main.split("function writeBackendInfo(", 1)[1].split("function removeBackendInfo()", 1)[0]
    for field in ("pid", "port", "appVersion", "startedAt"):
        assert field in write_info
        assert f'"{field}": ' in script, f"backend-info.json field {field} missing from castarro-boot.sh"

    assert 'SCRIPTS="$BACKEND_CODE/scripts"' in script and '"$SCRIPTS/web_ui.py"' in script
    assert "runtime-ready.json" in script and "runtime-ready.json" in main
    assert "/api/status" in script
    assert "backend_healthy" in script.split("PORT=$(", 1)[0], "must not start a second backend when one is healthy"
    assert "flock -n" in script


def test_boot_script_is_valid_lf_bash():
    raw = (ROOT / BOOT_SCRIPT).read_bytes()
    assert b"\r\n" not in raw, "castarro-boot.sh must use LF line endings"
    assert raw.startswith(b"#!/usr/bin/env bash\n")
    assert "*.sh text eol=lf" in read(".gitattributes")
    bash = shutil.which("bash")
    if bash:
        result = subprocess.run([bash, "-n", str(ROOT / BOOT_SCRIPT)], capture_output=True, text=True)
        assert result.returncode == 0, result.stderr


def test_packaged_deb_registers_reboot_entry():
    main = read("desktop/main.js")
    ensure = main.split("function ensureLinuxBootAutostart()", 1)[1].split("app.whenReady()", 1)[0]
    ready = main.split("app.whenReady().then(() => {", 1)[1].split("});", 1)[0]

    assert "ensureLinuxBootAutostart();" in ready
    assert 'process.platform !== "linux" || !app.isPackaged' in ensure
    assert '"package-type"' in ensure and 'packageType !== "deb"' in ensure
    assert '"scripts", "linux", LINUX_BOOT_SCRIPT_MARKER' in ensure
    assert "@reboot" in ensure
    assert '"crontab", ["-l"]' in ensure and '"crontab", ["-"]' in ensure
    assert "!line.includes(LINUX_BOOT_SCRIPT_MARKER)" in ensure, "other crontab lines must be kept"


if __name__ == "__main__":
    test_boot_script_starts_backend_like_desktop_app()
    test_boot_script_is_valid_lf_bash()
    test_packaged_deb_registers_reboot_entry()
    print("linux_boot_autostart_test: PASS")
