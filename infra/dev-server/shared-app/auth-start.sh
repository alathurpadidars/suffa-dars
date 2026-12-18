#!/bin/sh
# Starts the shared dev app's Firebase Auth emulator (Dockerfile, target "auth").
# Test accounts are saved under /emulator/data (a volume) when it stops, and loaded
# again when it starts, so a restart keeps them. The export goes in a folder inside
# the volume: the emulator replaces that folder, and a volume itself can't be replaced.
set -eu
saved=/emulator/data/export
if [ -f "$saved/firebase-export-metadata.json" ]; then
  exec firebase emulators:start --only auth --project demo-suffa --import "$saved" --export-on-exit "$saved"
fi
exec firebase emulators:start --only auth --project demo-suffa --export-on-exit "$saved"
