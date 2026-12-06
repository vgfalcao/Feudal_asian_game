import type { Application, Container } from "pixi.js";

export interface CameraOptions {
  worldWidth: number;
  worldHeight: number;
  maxScale?: number;
  /** Altura coberta por painéis na base da tela (HUD), em pixels. */
  bottomInset?: () => number;
}

/**
 * Pan e zoom do rolo: arrastar (mouse ou dedo), roda do mouse e pinça.
 * Um toque que quase não se move continua sendo clique, então personagens
 * continuam clicáveis.
 */
export class Camera {
  private pointers = new Map<number, { x: number; y: number }>();
  private dragDistance = 0;
  private pinchStart: { dist: number; scale: number } | null = null;
  private readonly maxScale: number;

  constructor(
    private app: Application,
    private world: Container,
    private opts: CameraOptions,
  ) {
    this.maxScale = opts.maxScale ?? 3;
    const canvas = app.canvas;
    canvas.style.touchAction = "none";
    canvas.addEventListener("pointerdown", this.onDown);
    window.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerup", this.onUp);
    window.addEventListener("pointercancel", this.onUp);
    canvas.addEventListener("wheel", this.onWheel, { passive: false });
    window.addEventListener("resize", () => this.clamp());
  }

  /** Recalcula os limites (por exemplo, quando o HUD muda de altura). */
  refresh(): void {
    this.clamp();
  }

  /** true se o último gesto foi um arrasto, para ignorar o "clique" no fim dele. */
  get wasDrag(): boolean {
    return this.dragDistance > 6;
  }

  private get visibleHeight(): number {
    return this.app.screen.height - (this.opts.bottomInset?.() ?? 0);
  }

  get minScale(): number {
    return this.visibleHeight / this.opts.worldHeight;
  }

  /** O rolo é lido da direita para a esquerda: começa mostrando a ponta direita. */
  showStart(): void {
    const s = Math.min(this.maxScale, Math.max(this.minScale, this.minScale * 1.15));
    this.world.scale.set(s);
    this.world.position.set(this.app.screen.width - this.opts.worldWidth * s, 0);
    this.clamp();
  }

  centerOn(worldX: number, worldY: number, zoom?: number): void {
    if (zoom) this.world.scale.set(Math.min(this.maxScale, Math.max(this.minScale, zoom)));
    const s = this.world.scale.x;
    this.world.position.set(this.app.screen.width / 2 - worldX * s, this.visibleHeight / 2 - worldY * s);
    this.clamp();
  }

  private zoomAt(screenX: number, screenY: number, newScale: number): void {
    const s = Math.min(this.maxScale, Math.max(this.minScale, newScale));
    const wx = (screenX - this.world.x) / this.world.scale.x;
    const wy = (screenY - this.world.y) / this.world.scale.y;
    this.world.scale.set(s);
    this.world.position.set(screenX - wx * s, screenY - wy * s);
    this.clamp();
  }

  private clamp(): void {
    const s = Math.max(this.world.scale.x, this.minScale);
    if (s !== this.world.scale.x) this.world.scale.set(s);
    const { width } = this.app.screen;
    const height = this.visibleHeight;
    const w = this.opts.worldWidth * s;
    const h = this.opts.worldHeight * s;
    this.world.x = w <= width ? (width - w) / 2 : Math.min(0, Math.max(width - w, this.world.x));
    this.world.y = h <= height ? (height - h) / 2 : Math.min(0, Math.max(height - h, this.world.y));
  }

  private onDown = (e: PointerEvent): void => {
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 1) this.dragDistance = 0;
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()] as [{ x: number; y: number }, { x: number; y: number }];
      this.pinchStart = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale: this.world.scale.x };
      this.dragDistance = Infinity;
    }
  };

  private onMove = (e: PointerEvent): void => {
    const prev = this.pointers.get(e.pointerId);
    if (!prev) return;
    const next = { x: e.clientX, y: e.clientY };
    this.pointers.set(e.pointerId, next);

    if (this.pointers.size === 1) {
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      this.dragDistance += Math.hypot(dx, dy);
      this.world.x += dx;
      this.world.y += dy;
      this.clamp();
    } else if (this.pointers.size === 2 && this.pinchStart) {
      const [a, b] = [...this.pointers.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      this.zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, this.pinchStart.scale * (dist / this.pinchStart.dist));
    }
  };

  private onUp = (e: PointerEvent): void => {
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) this.pinchStart = null;
  };

  private onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      this.zoomAt(e.clientX, e.clientY, this.world.scale.x * Math.exp(-e.deltaY * 0.0015));
    } else {
      this.world.x -= e.deltaX;
      this.clamp();
    }
  };
}
