const held = new Set<string>();
let keyDir = 0;
let onRestart: () => void = () => undefined;

export function getSteer(): number {
  return keyDir;
}

export function bindInput(restart: () => void): void {
  onRestart = restart;
  bindHold(must("#left"), "left");
  bindHold(must("#right"), "right");
  must("#restart").addEventListener("click", () => {
    onRestart();
  });
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onUp);
  window.addEventListener("blur", clearHeld);
}

function bindHold(el: HTMLElement, id: string): void {
  const add = (event: PointerEvent): void => {
    event.preventDefault();
    el.setPointerCapture(event.pointerId);
    held.add(id);
    syncKeys();
  };
  const remove = (): void => {
    held.delete(id);
    syncKeys();
  };
  el.addEventListener("pointerdown", add);
  el.addEventListener("pointerup", remove);
  el.addEventListener("pointercancel", remove);
}

function onKey(event: KeyboardEvent): void {
  const id = keyId(event.code);
  if (id) {
    event.preventDefault();
    if (!event.repeat) {
      held.add(id);
      syncKeys();
    }
  }
  if (event.code !== "Enter" && event.code !== "Space") {
    return;
  }
  const panel = document.querySelector("#panel");
  if (!(panel instanceof HTMLElement) || panel.hidden || event.repeat) {
    return;
  }
  event.preventDefault();
  onRestart();
}

function onUp(event: KeyboardEvent): void {
  const id = keyId(event.code);
  if (!id) {
    return;
  }
  held.delete(id);
  syncKeys();
}

function keyId(code: string): string | null {
  if (code === "ArrowLeft" || code === "KeyA") {
    return "left";
  }
  if (code === "ArrowRight" || code === "KeyD") {
    return "right";
  }
  return null;
}

function syncKeys(): void {
  const left = held.has("left");
  const right = held.has("right");
  if (left && !right) {
    keyDir = -1;
    return;
  }
  if (right && !left) {
    keyDir = 1;
    return;
  }
  keyDir = 0;
}

function clearHeld(): void {
  held.clear();
  syncKeys();
}

function must(sel: string): HTMLElement {
  const node = document.querySelector(sel);
  if (!(node instanceof HTMLElement)) {
    throw new Error(`Missing ${sel}`);
  }
  return node;
}
