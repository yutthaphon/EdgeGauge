import math
import os
import struct
import zlib


def make_png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    crc = zlib.crc32(chunk_type + data) & 0xFFFFFFFF
    return struct.pack(">I", len(data)) + chunk_type + data + struct.pack(">I", crc)


def render_icon_rgba(size: int) -> bytes:
    pixels = bytearray(size * size * 4)
    half = (size - 1) / 2.0
    bg_radius = size * 0.44
    corner = size * 0.22
    inner_box = size * 0.46 - corner

    for y in range(size):
        for x in range(size):
            px = x - half
            py = y - half

            # Rounded square SDF for dark slate badge
            qx = abs(px) - inner_box
            qy = abs(py) - inner_box
            sd_box = math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - corner

            r_px = math.hypot(px, py)
            angle = math.atan2(py, px)  # -pi..pi

            # Base badge color
            if sd_box <= 1.0:
                alpha_bg = max(0.0, min(1.0, 0.85 - sd_box))
                t_bg = (y / max(size - 1, 1))
                br = 11 + 8 * t_bg
                bg = 18 + 12 * t_bg
                bb = 34 + 20 * t_bg
                ba = alpha_bg
                # Subtle rim highlight
                if -1.8 <= sd_box <= 0.6:
                    rim = 0.22 * (1.0 - abs(sd_box + 0.6) / 1.4)
                    br += 180 * rim
                    bg += 220 * rim
                    bb += 255 * rim
            else:
                br = bg = bb = ba = 0.0

            # Outer subtle ring track
            ring_r = size * 0.295
            ring_w = max(1.1, size * 0.068)
            d_ring = abs(r_px - ring_r)
            if d_ring <= ring_w + 1.0 and ba > 0.0:
                cov = max(0.0, min(1.0, (ring_w + 0.7 - d_ring) * 0.9))
                # Track blend
                tr, tg, tb, ta = 60.0, 82.0, 112.0, 0.45 * cov
                br = br * (1 - ta) + tr * ta
                bg = bg * (1 - ta) + tg * ta
                bb = bb * (1 - ta) + tb * ta

                # Progress arc (~72% starting from -135 deg)
                norm = (angle + math.pi * 0.5) % (2.0 * math.pi)
                if norm <= 2.0 * math.pi * 0.74:
                    u = norm / (2.0 * math.pi * 0.74)
                    ar = 34.0 * (1 - u) + 6.0 * u
                    ag = 197.0 * (1 - u) + 182.0 * u
                    ab = 94.0 * (1 - u) + 212.0 * u
                    aa = min(1.0, cov * 1.15)
                    br = br * (1 - aa) + ar * aa
                    bg = bg * (1 - aa) + ag * aa
                    bb = bb * (1 - aa) + ab * aa

            # Soft center glowing core dot
            dot_r = max(1.0, size * 0.085)
            d_dot = r_px - dot_r
            if d_dot <= 1.5 and ba > 0.0:
                cov_d = max(0.0, min(1.0, 0.9 - d_dot))
                br = br * (1 - cov_d) + 34.0 * cov_d
                bg = bg * (1 - cov_d) + 215.0 * cov_d
                bb = bb * (1 - cov_d) + 165.0 * cov_d

            # Outer subtle ambient glow
            if ba > 0.0:
                glow = max(0.0, 1.0 - abs(r_px - ring_r) / (size * 0.17)) * 0.16
                br = min(255.0, br + 6.0 * glow)
                bg = min(255.0, bg + 182.0 * glow)
                bb = min(255.0, bb + 212.0 * glow)

            idx = (y * size + x) * 4
            pixels[idx] = max(0, min(255, int(round(br))))
            pixels[idx + 1] = max(0, min(255, int(round(bg))))
            pixels[idx + 2] = max(0, min(255, int(round(bb))))
            pixels[idx + 3] = max(0, min(255, int(round(ba * 255.0))))

    return bytes(pixels)


def encode_png(size: int, rgba: bytes) -> bytes:
    raw = bytearray()
    stride = size * 4
    for y in range(size):
        raw.append(0)  # filter type 0
        raw.extend(rgba[y * stride:(y + 1) * stride])
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), level=9)
    return b"\x89PNG\r\n\x1a\n" + make_png_chunk(b"IHDR", ihdr) + make_png_chunk(b"IDAT", idat) + make_png_chunk(b"IEND", b"")


def encode_ico(entries: list[tuple[int, bytes]]) -> bytes:
    header = struct.pack("<HHH", 0, 1, len(entries))
    offset = 6 + 16 * len(entries)
    dir_entries = bytearray()
    payload = bytearray()
    for size, png in entries:
        w = 0 if size >= 256 else size
        h = 0 if size >= 256 else size
        dir_entries.extend(struct.pack("<BBBBHHII", w, h, 0, 0, 1, 32, len(png), offset))
        payload.extend(png)
        offset += len(png)
    return header + bytes(dir_entries) + bytes(payload)


def main() -> None:
    out_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src-tauri", "icons")
    os.makedirs(out_dir, exist_ok=True)

    frames = {}
    for sz in (16, 32, 48, 128, 256):
        frames[sz] = encode_png(sz, render_icon_rgba(sz))

    with open(os.path.join(out_dir, "32x32.png"), "wb") as f:
        f.write(frames[32])
    with open(os.path.join(out_dir, "128x128.png"), "wb") as f:
        f.write(frames[128])
    with open(os.path.join(out_dir, "128x128@2x.png"), "wb") as f:
        f.write(frames[256])
    with open(os.path.join(out_dir, "icon.png"), "wb") as f:
        f.write(frames[256])
    with open(os.path.join(out_dir, "icon.ico"), "wb") as f:
        f.write(encode_ico([(16, frames[16]), (32, frames[32]), (48, frames[48]), (256, frames[256])]))

    print(f"Generated EdgeGauge icons in {out_dir}")


if __name__ == "__main__":
    main()
