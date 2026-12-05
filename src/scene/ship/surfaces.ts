import * as T from "three";

export function randomSequence(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function surface(
  width: number,
  height: number,
  paint: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  paint(ctx);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function shipSurfaces() {
  const rand = randomSequence(9127);
  const panels = surface(512, 512, (c) => {
    c.fillStyle = "#859098";
    c.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 8; row++)
      for (let col = -1; col < 4; col++) {
        const x = col * 148 + (row % 2) * 74,
          y = row * 64,
          shade = 109 + Math.floor(rand() * 24);
        c.fillStyle =
          "rgb(" + shade + "," + (shade + 8) + "," + (shade + 12) + ")";
        c.fillRect(x + 2, y + 2, 145, 61);
        c.fillStyle = "#4f5b62";
        c.fillRect(x, y, 148, 1);
        c.fillRect(x, y, 1, 64);
        for (const dx of [5, 140])
          for (const dy of [5, 57]) {
            c.fillStyle = "#a9afb0";
            c.fillRect(x + dx, y + dy, 2, 2);
          }
      }
    for (let i = 0; i < 8000; i++) {
      c.fillStyle = rand() > 0.5 ? "#dde9e819" : "#0b121b28";
      c.fillRect(rand() * 512, rand() * 512, 1 + rand() * 6, 1);
    }
  });
  panels.wrapS = panels.wrapT = T.RepeatWrapping;
  const normal = surface(256, 256, (c) => {
    c.fillStyle = "#8080ff";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = "#809cfa";
      c.fillRect(0, i * 32, 256, 1);
      c.fillStyle = "#8060fa";
      c.fillRect(0, i * 32 + 1, 256, 1);
    }
    for (let i = 0; i < 1100; i++) {
      c.fillStyle = "#7886fe";
      c.fillRect(rand() * 256, rand() * 256, rand() * 5, 1);
    }
  });
  normal.colorSpace = T.NoColorSpace;
  normal.wrapS = normal.wrapT = T.RepeatWrapping;
  const deck = surface(2048, 512, (c) => {
    c.fillStyle = "#414b50";
    c.fillRect(0, 0, 2048, 512);
    for (let j = 0; j < 8; j++)
      for (let i = -1; i < 16; i++) {
        const v = 56 + Math.floor(rand() * 15);
        c.fillStyle = "rgb(" + v + "," + (v + 7) + "," + (v + 10) + ")";
        c.fillRect(i * 145 + (j % 2) * 74, j * 64, 143, 62);
      }
    for (let i = 0; i < 29000; i++) {
      c.fillStyle = rand() > 0.48 ? "#e9e4ca20" : "#08101525";
      c.fillRect(rand() * 2048, rand() * 512, 2 + rand() * 8, 1);
    }
    const line = (
      pts: number[][],
      color: string,
      w: number,
      dash: number[] = [],
    ) => {
      c.beginPath();
      c.setLineDash(dash);
      c.strokeStyle = color;
      c.lineWidth = w;
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
      c.setLineDash([]);
    };
    for (const y of [58, 172])
      line(
        [
          [45, y],
          [1960, y],
        ],
        "#d5d5c2",
        5,
      );
    line(
      [
        [44, 116],
        [1990, 116],
      ],
      "#d3b363",
      4,
      [38, 22],
    );
    for (const y of [248, 385])
      line(
        [
          [70, y + 66],
          [640, y + 30],
          [1110, y - 22],
          [1830, y - 24],
        ],
        "#d8d7bd",
        5,
      );
    line(
      [
        [80, 383],
        [550, 361],
        [1100, 298],
        [1790, 298],
      ],
      "#dba34c",
      4,
      [36, 18],
    );
    for (let i = 0; i < 11; i++) {
      c.fillStyle = "#d3d4c1";
      c.fillRect(136 + i * 11, 71, 5, 89);
    }
    for (const x of [340, 540, 740, 940, 1140]) {
      line(
        [
          [x, 422],
          [x - 5, 480],
          [x + 125, 480],
          [x + 126, 422],
        ],
        "#b7aa82",
        3,
      );
    }
    for (const x of [120, 1820]) {
      c.strokeStyle = "#b0baac";
      c.lineWidth = 4;
      c.strokeRect(x, 198, 80, 50);
    }
    c.fillStyle = "#d2d4c6";
    c.font = "bold 66px monospace";
    c.fillText("01", 1660, 160);
    c.font = "bold 19px monospace";
    c.fillText("RAJ-01  /  ODYSSEY", 1040, 450);
    for (let i = 0; i < 42; i++) {
      c.fillStyle = i % 2 ? "#292f31" : "#c18c44";
      c.fillRect(920 + i * 7, 22, 7, 13);
    }
  });
  const badge = surface(512, 94, (c) => {
    c.fillStyle = "#48545b";
    c.fillRect(0, 0, 512, 94);
    c.fillStyle = "#d4d8c9";
    c.font = "bold 42px monospace";
    c.fillText("RAJ-01", 12, 51);
    c.font = "bold 23px monospace";
    c.fillText("ODYSSEY", 15, 80);
    c.beginPath();
    c.moveTo(404, 77);
    c.lineTo(451, 12);
    c.lineTo(499, 77);
    c.lineTo(451, 47);
    c.closePath();
    c.fill();
  });
  return { panels, deck, normal, badge };
}
