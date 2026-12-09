#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""TDRcheck 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (238, 241, 244)
CARD = (251, 252, 254)
INK = (17, 24, 32)
INK2 = (27, 37, 48)
MUT = (70, 82, 94)
FAINT = (86, 99, 112)
RULE = (203, 213, 222)
TEAL = (31, 63, 77)
RUST = (139, 63, 42)
OK = (47, 90, 74)
CREAM = (223, 235, 239)
GRID = (228, 233, 238)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="TDRcheck">\n'
    '<rect width="64" height="64" rx="13" fill="#1f3f4d"/>\n'
    '<ellipse cx="32" cy="18" rx="16" ry="6" fill="#dfebef"/>\n'
    '<path d="M16 18v20c0 3.3 7.2 6 16 6s16-2.7 16-6V18" fill="none" stroke="#dfebef" stroke-width="3"/>\n'
    '<path d="M16 28c0 3.3 7.2 6 16 6s16-2.7 16-6" fill="none" stroke="#dfebef" stroke-width="3"/>\n'
    '<circle cx="46" cy="45" r="9" fill="#8a3b2a"/>\n'
    '<path d="M42 45.2l2.8 2.8 5.4-5.6" stroke="#dfebef" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '</svg>\n'
)


def mark(d, cx, cy, s, cream, teal, rust):
    """원통(저장 매체) + 체크 — ‘30년 뒤에도 열리는가’의 표식."""
    d.ellipse([cx - 16 * s, cy - 13 * s, cx + 16 * s, cy - 5 * s], fill=cream)
    d.rectangle([cx - 16 * s, cy - 9 * s, cx + 16 * s, cy + 5 * s], fill=cream)
    d.ellipse([cx - 16 * s, cy - 1 * s, cx + 16 * s, cy + 7 * s], fill=cream)
    for dy in (-14, -4, 6):
        d.line([cx - 16 * s, cy + dy * s, cx + 16 * s, cy + dy * s], fill=teal, width=max(1, int(2.2 * s)))
    d.ellipse([cx + 7 * s, cy + 5 * s, cx + 25 * s, cy + 23 * s], fill=rust)
    d.line([cx + 12 * s, cy + 14 * s, cx + 15 * s, cy + 17 * s], fill=cream, width=max(1, int(2.6 * s)))
    d.line([cx + 15 * s, cy + 17 * s, cx + 20 * s, cy + 11 * s], fill=cream, width=max(1, int(2.6 * s)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=TEAL)
        mark(d, 29 * s, 27 * s, s * 0.86, CREAM, TEAL, RUST)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=GRID, width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=GRID, width=1)
    d.rectangle([0, 0, W, 10], fill=TEAL)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=TEAL)
    mark(d, 88, 80, 0.62, CREAM, TEAL, RUST)
    d.text((136, 50), "TDRcheck", font=serif_b(40), fill=INK)
    d.text((138, 106), "디지털 저장소 자가진단 · digital repository check", font=sans(17), fill=MUT)

    d.text((64, 168), "그 저장소,", font=serif_b(50), fill=INK)
    d.text((64, 232), "30년 뒤에도 열리는가", font=serif_b(40), fill=INK)
    d.text((64, 330), "합의서·AIP·해시·위험 등록·자체감사.", font=sans(21), fill=INK2)
    d.text((64, 366), "문서로 남지 않은 빈칸을 저장소 이름으로 짚습니다.", font=sans(21), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛 권역 8개 저장소", font=sans_b(17), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(245, 227, 220), outline=RUST, width=2)
    d.text((798, 198), "D", font=serif_b(40), fill=RUST)
    d.text((866, 190), "52.6", font=serif_b(50), fill=TEAL)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    rows = [
        ("한빛디지털기록원", "국가 — 여덟 신호 문서화 완료", "정상", True),
        ("시립기록관 디지털보존소", "공공 — 합의서·권한 없음", "보완 필요", False),
        ("민간클라우드 아카이브", "민간 — 무결성·계획 없음", "무결성 없음", False),
    ]
    y = 288
    for name, line, tag, ok in rows:
        d.rounded_rectangle([770, y, 1118, y + 56], radius=9, fill=(240, 243, 246), outline=RULE)
        d.ellipse([782, y + 16, 806, y + 40], fill=CREAM if ok else (245, 227, 220))
        d.text((789, y + 20), name[0], font=sans_b(13), fill=(OK if ok else RUST))
        d.text((814, y + 10), name, font=sans_b(14), fill=INK)
        d.text((814, y + 32), line, font=sans(11), fill=MUT)
        d.text((1006, y + 20), tag, font=sans_b(11), fill=(OK if ok else RUST))
        y += 64
    d.text((770, 484), "저장소 8곳 · 지적 23건 · 전송 0", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/tdrcheck · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
