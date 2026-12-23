"""Turn the space shooter GIF into a small WebP. Usage: shrink_game.py game.gif game.webp"""
import os
import sys

from PIL import Image

SPEED = 2  # 2 = twice as fast as the original game. A higher number makes a shorter, smaller file.
FPS = 12  # pictures per second. A lower number makes a smaller file.

source, target = sys.argv[1:3]
game = Image.open(source)
frames, clock, next_frame = [], 0, 0
for i in range(game.n_frames):
    game.seek(i)
    if clock >= next_frame:
        frames.append(game.convert("RGB"))
        next_frame += 1000 / FPS * SPEED
    clock += game.info.get("duration", 50)

frames[0].save(target, save_all=True, append_images=frames[1:], duration=round(1000 / FPS), loop=0,
               lossless=True, quality=70, method=4, minimize_size=True)
print(f"{len(frames)} frames, {os.path.getsize(source) // 1024} KB to {os.path.getsize(target) // 1024} KB")
