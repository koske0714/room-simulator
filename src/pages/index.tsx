import styles from "./Home.module.css";
import { useState } from "react";

type Furniture = {
  id: number;
  name: string;
  width: number; // m
  height: number; // m
  x: number; // 部屋の左上からの位置(m)
  y: number;
};

const furnitureTypes = [
  { name: "ベッド", width: 1.0, height: 2.1 },
  { name: "デスク", width: 1.2, height: 0.6 },
  { name: "本棚", width: 0.9, height: 0.3 },
  { name: "ダイニングテーブル", width: 0.9, height: 0.9 },
  { name: "ソファ", width: 1.8, height: 0.9 },
  { name: "テレビ台", width: 1.2, height: 0.4 },
  { name: "冷蔵庫", width: 0.6, height: 0.65 },
  { name: "ローテーブル", width: 0.9, height: 0.45 },
  { name: "人", width: 0.45, height: 0.3 },
  { name: "扉", width: 0.8, height: 0.1 },
  { name: "窓", width: 1.2, height: 0.1 },
];
const SCALE = 70; // 1m = 70px

export default function Home() {
  const [tatami, setTatami] = useState(6);
  const [ratio, setRatio] = useState(1);
  const [furnitures, setFurnitures] = useState<Furniture[]>([
    { id: 1, name: "ベッド", width: 1.0, height: 2.1, x: 0.2, y: 0.2 },
  ]);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const handleMouseDown = (e: React.MouseEvent, furniture: Furniture) => {
    const roomRect = e.currentTarget.parentElement!.getBoundingClientRect();
    const mouseXInRoom = (e.clientX - roomRect.left) / SCALE;
    const mouseYInRoom = (e.clientY - roomRect.top) / SCALE;
    setOffset({ x: mouseXInRoom - furniture.x, y: mouseYInRoom - furniture.y });
    setDraggingId(furniture.id);
    setSelectedId(furniture.id);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggingId === null) return;
    const roomRect = e.currentTarget.getBoundingClientRect();
    const mouseXInRoom = (e.clientX - roomRect.left) / SCALE;
    const mouseYInRoom = (e.clientY - roomRect.top) / SCALE;
    setFurnitures((prev) =>
      prev.map((f) =>
        f.id === draggingId
          ? { ...f, x: mouseXInRoom - offset.x, y: mouseYInRoom - offset.y }
          : f
      )
    );
  };

  const handleMouseUp = () => {
    if (draggingId !== null) {
      setFurnitures((prev) =>
        prev.map((f) => {
          if (f.id !== draggingId) return f;
          if (f.name === "扉" || f.name === "窓") {
            return snapToWall(f);
          }
          return f;
        })
      );
    }
    setDraggingId(null);
  };

  const addFurniture = (type: { name: string; width: number; height: number }) => {
    const newFurniture: Furniture = {
      id: Date.now(),
      name: type.name,
      width: type.width,
      height: type.height,
      x: 0,
      y: 0,
    };
    setFurnitures((prev) => [...prev, newFurniture]);
  };

  const updateFurnitureSize = (id: number, width: number, height: number) => {
    setFurnitures((prev) =>
      prev.map((f) => (f.id === id ? { ...f, width, height } : f))
    );
  };

  const rotateFurniture = (id: number) => {
    setFurnitures((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, width: f.height, height: f.width } : f
      )
    );
  };
  const snapToWall = (f: Furniture): Furniture => {
    const distTop = f.y;
    const distBottom = height - (f.y + f.height);
    const distLeft = f.x;
    const distRight = width - (f.x + f.width);
    const minDist = Math.min(distTop, distBottom, distLeft, distRight);

    if (minDist === distTop) {
      return { ...f, y: 0 };
    } else if (minDist === distBottom) {
      return { ...f, y: height - f.height };
    } else if (minDist === distLeft) {
      return { ...f, x: 0 };
    } else {
      return { ...f, x: width - f.width };
    }
  };
  const removeFurniture = (id: number) => {
    setFurnitures((prev) => prev.filter((f) => f.id !== id));
  };
  const areaPerTatami = 1.62;
  const INNER_RATIO = 0.92; // 内法面積は壁芯面積の92%（差8%）
  const outerArea = tatami * areaPerTatami; // 壁芯面積
  const totalArea = outerArea * INNER_RATIO; // 内法面積
  const width = Math.sqrt(totalArea / ratio);
  const height = width * ratio;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>家具配置シミュレーター</h1>

      <div className={styles.controls}>
        <label>
          畳数:
          <input
            type="number"
            defaultValue={tatami}
            onBlur={(e) => setTatami(Number(e.target.value))}
          />
          畳
        </label>
        <label>
          縦横比: {ratio.toFixed(2)}
          <input
            type="range"
            min="0.3"
            max="3"
            step="0.05"
            value={ratio}
            onChange={(e) => setRatio(Number(e.target.value))}
          />
        </label>
      </div>

      <p className={styles.info}>面積: {totalArea.toFixed(2)} ㎡</p>
      <p className={styles.info}>横: {width.toFixed(2)} m ／ 縦: {height.toFixed(2)} m</p>

      <div className={styles.furnitureButtons}>
        {furnitureTypes.map((type) => (
          <button key={type.name} onClick={() => addFurniture(type)}>
            {type.name}
          </button>
        ))}
      </div>
      <div className={styles.layout}>
        <div
          className={styles.room}
          style={{
            position: "relative",
            width: width * SCALE,
            height: height * SCALE,
            border: "2px solid #333",
          }}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {furnitures.map((furniture) => {
            const isOutOfBounds =
              furniture.x < 0 ||
              furniture.y < 0 ||
              furniture.x + furniture.width > width ||
              furniture.y + furniture.height > height;

            return (
              <div
                key={furniture.id}
                className={styles.furniture}
                onMouseDown={(e) => handleMouseDown(e, furniture)}
                style={{
                  position: "absolute",
                  left: furniture.x * SCALE,
                  top: furniture.y * SCALE,
                  width: furniture.width * SCALE,
                  height: furniture.height * SCALE,
                  background: isOutOfBounds
                    ? "#f4a4a4"
                    : furniture.name === "人"
                      ? "#ffd166"
                      : furniture.name === "扉"
                        ? "#8b5a2b"
                        : furniture.name === "窓"
                          ? "#a8dadc"
                          : "#8ecae6",
                  border: isOutOfBounds ? "2px solid red" : "1px solid #333",
                  cursor: "move",
                }}
              >
                {furniture.name}
              </div>
            );
          })}
        </div>

        <div className={styles.sidePanel}>
          {selectedId === null ? (
            <p className={styles.info}>家具をクリックすると、ここでサイズ変更・削除ができます。</p>
          ) : (
            (() => {
              const selected = furnitures.find((f) => f.id === selectedId);
              if (!selected) return null;
              return (
                <div>
                  <h3>{selected.name}</h3>
                  <label className={styles.panelLabel}>
                    幅 (m):
                    <input
                      type="number"
                      step="0.1"
                      defaultValue={selected.width}
                      key={`width-${selected.id}`}
                      onBlur={(e) =>
                        updateFurnitureSize(selected.id, Number(e.target.value), selected.height)
                      }
                    />
                  </label>
                  <label className={styles.panelLabel}>
                    奥行 (m):
                    <input
                      type="number"
                      step="0.1"
                      defaultValue={selected.height}
                      key={`height-${selected.id}`}
                      onBlur={(e) =>
                        updateFurnitureSize(selected.id, selected.width, Number(e.target.value))
                      }
                    />
                  </label>
                  <button
                    className={styles.rotateButton}
                    onClick={() => rotateFurniture(selected.id)}
                  >
                    90度回転
                  </button>
                  <button
                    className={styles.deleteButton}
                    onClick={() => {
                      removeFurniture(selected.id);
                      setSelectedId(null);
                    }}
                  >
                    この家具を削除
                  </button>
                </div>
              );
            })()
          )}
        </div>
      </div>
    </div>
  );
}