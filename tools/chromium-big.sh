#!/bin/sh
# Chromium with a larger GPU tile budget: big CSS-3D layers (2.5D sets) otherwise render as black tiles.
exec /opt/pw-browsers/chromium "$@" --force-gpu-mem-available-mb=8192 --max-active-webgl-contexts=4
