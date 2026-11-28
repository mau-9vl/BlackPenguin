import {
  afterNextRender,
  Directive,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  inject,
} from '@angular/core';

type Point = { x: number; y: number; dx: number; dy: number; phase: number };

/** Render cached network geometry on one canvas; SVG retains keyboard and screen-reader access. */
@Directive({ selector: 'svg[appLivingNetwork]', standalone: true })
export class LivingNetworkDirective implements OnChanges, OnDestroy {
  @Input() networkMotionPaused = false;
  private readonly host: SVGSVGElement =
    inject<ElementRef<SVGSVGElement>>(ElementRef).nativeElement;
  private readonly points = new Map<string, Point>();
  private circles: { el: SVGCircleElement; point: Point }[] = [];
  private lines: { el: SVGLineElement; from: Point; to: Point }[] = [];
  private signals: {
    el: SVGCircleElement;
    from: Point;
    to: Point;
    phase: number;
    duration: number;
  }[] = [];
  private labels: { el: SVGTextElement; point: Point }[] = [];
  private observer?: IntersectionObserver;
  private media?: MediaQueryList;
  private frame = 0;
  private visible = false;
  private ready = false;
  private last = 0;
  private elapsed = 0;
  private activeCluster: Element | null = null;
  private defaultNode: Element | null = null;
  private tooltip?: HTMLElement;
  private tooltipPoint?: Point;
  private resize?: ResizeObserver;
  private width = 0;
  private canvas?: HTMLCanvasElement;
  private context?: CanvasRenderingContext2D;
  private pixelRatio = 1;
  private renderedCircles: {
    point: Point;
    el: SVGCircleElement;
    radius: number;
    sprite: HTMLCanvasElement;
    cluster: Element | null;
  }[] = [];
  private sprites = new Map<string, HTMLCanvasElement>();

  private sprite(fill: string, halo = false): HTMLCanvasElement {
    const key = fill + halo;
    const cached = this.sprites.get(key);
    if (cached) return cached;
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 40;
    const ctx = sprite.getContext('2d')!;
    ctx.beginPath();
    ctx.arc(20, 20, 17, 0, Math.PI * 2);
    if (halo) {
      ctx.strokeStyle = '#c8c3b866';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      const id = fill.match(/#([^)'" ]+)/)?.[1];
      const stops = id ? this.host.querySelectorAll(`#${id} stop`) : [];
      if (stops.length) {
        const gradient = ctx.createRadialGradient(14, 12, 1, 20, 20, 20);
        stops.forEach((stop) =>
          gradient.addColorStop(
            parseFloat(stop.getAttribute('offset')!) / 100,
            stop.getAttribute('stop-color')!,
          ),
        );
        ctx.fillStyle = gradient;
      } else ctx.fillStyle = fill;
      ctx.fill();
    }
    this.sprites.set(key, sprite);
    return sprite;
  }

  private paint(): void {
    const ctx = this.context;
    if (!ctx || !this.canvas || !this.width) return;
    const scale = this.width / 510;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(
      this.pixelRatio * scale,
      0,
      0,
      this.pixelRatio * scale,
      -35 * this.pixelRatio * scale,
      -25 * this.pixelRatio * scale,
    );
    const active = this.activeCluster ? this.clusterPoints.get(this.activeCluster) : undefined;
    for (const highlighted of [false, true]) {
      ctx.beginPath();
      for (const { from: a, to: b } of this.lines) {
        if (!!active && (active.has(a) || active.has(b)) !== highlighted) continue;
        if (!active && highlighted) continue;
        ctx.moveTo(a.x + a.dx, a.y + a.dy);
        ctx.lineTo(b.x + b.dx, b.y + b.dy);
      }
      ctx.strokeStyle = highlighted
        ? '#e99e10'
        : active
          ? 'rgba(153,153,150,.11)'
          : 'rgba(153,153,150,.40)';
      ctx.lineWidth = highlighted ? 1.1 : 0.65;
      ctx.stroke();
    }
    for (const { point: p, radius, sprite, cluster, el } of this.renderedCircles) {
      ctx.globalAlpha = active && cluster !== this.activeCluster ? 0.24 : 1;
      ctx.drawImage(
        sprite,
        p.x + p.dx - radius * 1.18,
        p.y + p.dy - radius * 1.18,
        radius * 2.36,
        radius * 2.36,
      );
      if (active && cluster === this.activeCluster && el.matches('.lead-node, .team-agent-node')) {
        ctx.beginPath();
        ctx.arc(p.x + p.dx, p.y + p.dy, radius + 0.5, 0, Math.PI * 2);
        ctx.strokeStyle = '#fff9df';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    const seconds = this.elapsed / 1000;
    const signal = this.sprite('#fff9df');
    for (const { from: a, to: b, phase, duration } of this.signals) {
      // Constant travel speed and a cosine fade avoid repeated stop/start pulses.
      const progress = (seconds / (duration * 1.25) + phase) % 1;
      const x = a.x + a.dx + (b.x + b.dx - a.x - a.dx) * progress;
      const y = a.y + a.dy + (b.y + b.dy - a.y - a.dy) * progress;
      ctx.globalAlpha =
        Math.sin(Math.PI * progress) ** 0.65 *
        (active && !active.has(a) && !active.has(b) ? 0.2 : 1);
      ctx.drawImage(signal, x - 3.6, y - 3.6, 7.2, 7.2);
    }
    ctx.globalAlpha = 1;
    ctx.font = '9px system-ui';
    ctx.textAlign = 'center';
    ctx.lineWidth = 2.5;
    for (const { el, point: p } of this.labels) {
      ctx.strokeStyle = '#000';
      ctx.fillStyle = '#fff9df';
      const x = Number(el.getAttribute('x')) + p.dx,
        y = Number(el.getAttribute('y')) + p.dy;
      ctx.strokeText(el.textContent?.trim() ?? '', x, y);
      ctx.fillText(el.textContent?.trim() ?? '', x, y);
    }
  }

  private readonly onCanvasPointer = (event: PointerEvent) => {
    const rect = this.host.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * 510) / rect.width + 35;
    const y = ((event.clientY - rect.top) * 510) / rect.width + 25;
    let nearest: (typeof this.renderedCircles)[number] | undefined;
    let distance = 10;
    for (const circle of this.renderedCircles) {
      if (!circle.el.hasAttribute('data-node-name')) continue;
      const d = Math.hypot(
        circle.point.x + circle.point.dx - x,
        circle.point.y + circle.point.dy - y,
      );
      if (d < distance) {
        nearest = circle;
        distance = d;
      }
    }
    this.highlight(nearest?.cluster ?? this.defaultNode?.closest('.lead-cluster') ?? null);
    this.showTooltip(nearest?.el ?? this.defaultNode);
  };

  private showTooltip(target: Element | null): void {
    const node =
      target?.closest('[data-node-name]') ??
      target?.closest('.lead-cluster')?.querySelector('.lead-node');
    const circle = this.circles.find((item) => item.el === node);
    if (!this.tooltip) return;
    this.tooltipPoint = circle?.point;
    this.tooltip.hidden = !circle;
    if (node && circle) {
      this.tooltip.querySelector('strong')!.textContent = node.getAttribute('data-node-name');
      this.tooltip.querySelector('span')!.textContent = node.getAttribute('data-node-role');
      this.positionTooltip();
    }
  }
  private positionTooltip(): void {
    if (!this.tooltip || !this.tooltipPoint || !this.width) return;
    const p = this.tooltipPoint;
    const scale = this.width / 510;
    const half = Math.min(120, this.width / 2);
    const x = Math.max(half, Math.min(this.width - half, (p.x + p.dx - 35) * scale));
    const y = Math.max(12, (p.y + p.dy - 25) * scale + 16);
    this.tooltip.style.transform = `translate3d(${x}px, ${y}px, 0) translateX(-50%)`;
  }
  private clusterPoints = new Map<Element, Set<Point>>();

  private highlight(cluster: Element | null): void {
    if (cluster === this.activeCluster) return;
    this.activeCluster?.classList.remove('is-highlighted');
    this.activeCluster = cluster;
    cluster?.classList.add('is-highlighted');
    this.host.classList.toggle('has-highlight', !!cluster);
    const points = cluster ? this.clusterPoints.get(cluster) : undefined;
    for (const { el, from, to } of this.lines) {
      el.classList.toggle('is-connected', !!points && (points.has(from) || points.has(to)));
    }
    if (this.media?.matches || this.networkMotionPaused) this.paint();
  }
  private readonly onPointer = (event: Event) => {
    const target = event.target instanceof Element ? event.target : null;
    this.highlight(target?.closest('.lead-cluster') ?? null);
    this.showTooltip(target);
  };
  private readonly onLeave = () => {
    const focused = this.host.querySelector('.lead-cluster:focus') ?? this.defaultNode;
    this.highlight(focused?.closest('.lead-cluster') ?? null);
    this.showTooltip(focused);
  };
  private readonly onFocusOut = (event: FocusEvent) => {
    const next =
      event.relatedTarget instanceof Element && this.host.contains(event.relatedTarget)
        ? event.relatedTarget
        : this.defaultNode;
    this.highlight(next?.closest('.lead-cluster') ?? null);
    this.showTooltip(next);
  };

  private point(x: number, y: number): Point {
    const key = `${x.toFixed(6)},${y.toFixed(6)}`;
    let p = this.points.get(key);
    if (!p) {
      p = { x, y, dx: 0, dy: 0, phase: this.points.size * 2.399963 };
      this.points.set(key, p);
    }
    return p;
  }

  constructor() {
    afterNextRender(() => this.initialize());
  }

  private initialize(): void {
    const number = (el: Element, attr: string) => Number(el.getAttribute(attr));
    this.circles = Array.from(
      this.host.querySelectorAll<SVGCircleElement>(
        'circle:not(.network-particle):not(.agent-to-agent-signal)',
      ),
    ).map((el) => ({ el, point: this.point(number(el, 'cx'), number(el, 'cy')) }));
    this.lines = Array.from(this.host.querySelectorAll<SVGLineElement>('line')).map((el) => ({
      el,
      from: this.point(number(el, 'x1'), number(el, 'y1')),
      to: this.point(number(el, 'x2'), number(el, 'y2')),
    }));
    this.signals = Array.from(
      this.host.querySelectorAll<SVGCircleElement>('.network-particle, .agent-to-agent-signal'),
    ).map((el, i) => {
      const x = number(el, 'cx'),
        y = number(el, 'cy');
      return {
        el,
        from: this.point(x, y),
        to: this.point(
          x + parseFloat(el.style.getPropertyValue('--dx')),
          y + parseFloat(el.style.getPropertyValue('--dy')),
        ),
        phase: (i * 0.618034) % 1,
        duration: 5 + (i % 5),
      };
    });
    this.labels = Array.from(this.host.querySelectorAll<SVGTextElement>('text')).map((el) => {
      const x = number(el, 'x'),
        y = number(el, 'y');
      const nearest = [...this.points.values()].sort(
        (a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y),
      )[0];
      return { el, point: nearest };
    });
    for (const { el, point } of this.circles) {
      const cluster = el.closest('.lead-cluster');
      if (!cluster) continue;
      if (!this.clusterPoints.has(cluster)) this.clusterPoints.set(cluster, new Set());
      this.clusterPoints.get(cluster)!.add(point);
    }
    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('aria-hidden', 'true');
    Object.assign(this.canvas.style, {
      position: 'absolute',
      left: '0',
      top: '0',
      pointerEvents: 'none',
    });
    const context = this.canvas.getContext('2d');
    if (!context) return;
    this.context = context;
    this.renderedCircles = this.circles.map(({ el, point }) => {
      const style = getComputedStyle(el);
      return {
        el,
        point,
        radius: parseFloat(style.r) || Number(el.getAttribute('r')),
        sprite: this.sprite(style.fill, el.classList.contains('lead-halo')),
        cluster: el.closest('.lead-cluster'),
      };
    });
    this.host.after(this.canvas);
    this.host.style.opacity = '0';
    this.host.addEventListener('pointermove', this.onCanvasPointer);
    this.host.addEventListener('pointerleave', this.onLeave);
    this.host.addEventListener('focusin', this.onPointer);
    this.host.addEventListener('focusout', this.onFocusOut);
    this.tooltip =
      this.host.closest('figure')?.querySelector<HTMLElement>('.network-tooltip') ?? undefined;
    this.resize = new ResizeObserver(() => {
      this.width = this.host.getBoundingClientRect().width;
      this.pixelRatio = Math.min(devicePixelRatio || 1, 2);
      const height = (this.width * 500) / 510;
      if (this.canvas) {
        this.canvas.width = Math.round(this.width * this.pixelRatio);
        this.canvas.height = Math.round(height * this.pixelRatio);
        this.canvas.style.width = this.width + 'px';
        this.canvas.style.height = height + 'px';
      }
      this.paint();
      this.positionTooltip();
    });
    this.resize.observe(this.host);
    this.media = matchMedia('(prefers-reduced-motion: reduce)');
    this.media.addEventListener('change', this.sync);
    document.addEventListener('visibilitychange', this.sync);
    this.defaultNode = this.host.querySelector('.lead-node');
    this.highlight(this.defaultNode?.closest('.lead-cluster') ?? null);
    this.showTooltip(this.defaultNode);
    this.ready = true;
    this.observer = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.sync();
    });
    this.observer.observe(this.host);
  }

  ngOnChanges(): void {
    this.sync();
  }

  private readonly sync = () => {
    cancelAnimationFrame(this.frame);
    this.last = 0;
    if (
      this.ready &&
      this.visible &&
      !this.networkMotionPaused &&
      !this.media?.matches &&
      !document.hidden
    )
      this.frame = requestAnimationFrame(this.tick);
  };

  private readonly tick = (now: number) => {
    if (this.last) this.elapsed += Math.min(now - this.last, 80) * 5;
    this.last = now;
    {
      const seconds = this.elapsed / 1000;
      for (const p of this.points.values()) {
        p.dx =
          Math.sin(seconds / (12 + (p.phase % 4)) + p.phase) * 15 +
          Math.sin(seconds / 23 + p.phase * 0.4) * 3;
        p.dy =
          Math.cos(seconds / (14 + (p.phase % 3)) + p.phase * 0.7) * 15 +
          Math.sin(seconds / 27 + p.phase * 0.6) * 3;
      }
      this.paint();
    }
    this.positionTooltip();
    this.frame = requestAnimationFrame(this.tick);
  };

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
    this.resize?.disconnect();
    this.host.removeEventListener('pointermove', this.onCanvasPointer);
    this.canvas?.remove();
    this.host.removeEventListener('pointerleave', this.onLeave);
    this.host.removeEventListener('focusin', this.onPointer);
    this.host.removeEventListener('focusout', this.onFocusOut);
    this.media?.removeEventListener('change', this.sync);
    document.removeEventListener('visibilitychange', this.sync);
  }
}
