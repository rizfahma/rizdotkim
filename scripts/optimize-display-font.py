"""Reproduce the committed ExtraBold face without adding a build/runtime tool.

Run with fonttools[woff]==4.69.1 and brotli==1.2.1. The original OFL font,
character coverage and 12-96 optical-size axis are retained. Only the weight
axis is pinned for this dedicated 800 face; other weights use the original.
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = Path(__file__).resolve().parents[1]
source = root / "src/assets/fonts/BricolageGrotesque-Variable.woff2"
target = root / "src/assets/fonts/BricolageGrotesque-ExtraBold.woff2"
font = instantiateVariableFont(TTFont(source, recalcTimestamp=False), {"wght": 800}, inplace=False)
font.save(target)
print(f"ExtraBold with original optical sizes: {target.stat().st_size:,} bytes")
