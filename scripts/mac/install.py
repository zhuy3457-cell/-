"""Enable the paired reader at user login. Run only after checking the target site's data."""
import os
import plistlib
import shutil
import subprocess
import sys
from pathlib import Path

home = Path.home()
here = Path(__file__).resolve().parent
support = home / "Library/Application Support/SuXueBackup"
reader = support / "reader"
label = "com.suxue.study.backup"
folder = home / "Library/LaunchAgents"
plist = folder / (label + ".plist")
domain = f"gui/{os.getuid()}"
if sys.platform != "darwin" or os.getuid() == 0:
    raise SystemExit("Use the signed-in Mac account.")
if len(sys.argv) != 2 or not sys.argv[1].replace("-", "").isalnum():
    raise SystemExit("Expected the name of the paired Keychain entry.")
if not reader.is_file():
    raise SystemExit("Pair the signed reader first.")
os.umask(0o077)
node = subprocess.check_output(["node", "-p", "process.execPath"], text=True).strip()
folder.mkdir(parents=True,exist_ok=True)
existing = subprocess.run(["launchctl","print",domain+"/"+label],capture_output=True)
if existing.returncode == 0:
    raise SystemExit("Already running. Check the last good backup before switching workspaces.")
subprocess.run([node,str(here.parent/"build-offline.mjs"),str(support/"fresh.html")],check=True)
(support/"fresh.html").replace(support/"suxue.html")
shutil.copyfile(here/"backup.mjs",support/"backup.mjs")
(support/"pairing.txt").write_text(sys.argv[1],encoding="utf8")
# Keep Mac credentials strictly in Keychain. No shell, pasted tokens or input records in this plist.
config = dict(Label=label,ProgramArguments=[node,str(support/"backup.mjs")],RunAtLoad=True,
              KeepAlive=True,ThrottleInterval=30,ProcessType="Background",WorkingDirectory=str(support))
with plist.open("wb") as f:
    plistlib.dump(config,f)
subprocess.run(["plutil","-lint",str(plist)],check=True)
subprocess.run(["launchctl","bootstrap",domain,str(plist)],check=True)
