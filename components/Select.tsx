"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, useSyncExternalStore } from "react";

export type SelectOption = { value: string; label: string; count?: number };

const noop = () => () => {};
const canPopover = () => typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * The interface studies' dropdown (ritz-interface-studies, select.js), as a React component. A hidden native
 * select owns the value, so the form submits it and it works before JavaScript loads; the popup only owns a
 * cursor. The menu grows from the corner next to its trigger, the checkmark stays on the chosen option while the
 * highlight follows the pointer or the arrow keys, and typing a letter jumps to the next match.
 */
export function Select({
  name,
  label,
  prefix,
  options,
  value,
  pending = false,
  minWidth = 186,
  onCommit,
}: {
  name: string;
  /** The accessible name, for the trigger and the list. */
  label: string;
  /** Muted text before the chosen option in the trigger. */
  prefix?: string;
  options: SelectOption[];
  value: string;
  /** Options or counts still on their way: the trigger shows a spinner in place of its arrow. */
  pending?: boolean;
  /** The narrowest the menu gets, for options longer than the trigger. */
  minWidth?: number;
  onCommit?: (value: string) => void;
}) {
  const id = useId();
  const enhanced = useSyncExternalStore(noop, canPopover, () => false);
  const [selected, setSelected] = useState(value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const keyboard = useRef(false);
  const query = useRef({ text: "", time: 0 });
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLSpanElement>(null);
  const scroll = useRef<HTMLSpanElement>(null);
  const native = useRef<HTMLSelectElement>(null);

  // A new value from the server (after a navigation) wins over the local one.
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    setSelected(value);
  }

  const index = Math.max(0, options.findIndex((o) => o.value === selected));
  const current = options[index];

  const position = () => {
    const box = trigger.current?.parentElement;
    const el = menu.current;
    if (!box || !el || !scroll.current) return;
    const rect = box.getBoundingClientRect();
    const v = window.visualViewport;
    const origin = el.getBoundingClientRect().left - (parseFloat(el.style.left) || 0);
    const top = v?.offsetTop ?? 0;
    const left = (v?.offsetLeft ?? 0) + origin;
    const width = Math.min(v?.width ?? innerWidth, document.documentElement.getBoundingClientRect().width);
    const height = v?.height ?? innerHeight;
    const above = rect.top - top - 16;
    const below = top + height - rect.bottom - 16;
    const w = Math.min(width - 20, Math.max(minWidth, rect.width));
    el.style.width = `${w}px`;
    const full = scroll.current.scrollHeight + 2;
    const up = below < full && above > below;
    const h = Math.max(0, Math.min(full, up ? above : below));
    const right = rect.left + w > left + width - 10;
    el.style.setProperty("--originY", up ? "100%" : "0%");
    el.style.setProperty("--originX", right ? "100%" : "0%");
    el.style.maxHeight = `${h}px`;
    el.style.left = `${clamp(right ? rect.right - w : rect.left, left + 10, left + width - w - 10) - origin}px`;
    el.style.top = `${Math.round(up ? rect.top - h - 6 : rect.bottom + 6)}px`;
  };

  const reveal = (i: number) => {
    const area = scroll.current;
    const row = area?.children[i] as HTMLElement | undefined;
    if (!area || !row) return;
    if (row.offsetTop < area.scrollTop + 5) area.scrollTop = row.offsetTop - 5;
    else if (row.offsetTop + row.offsetHeight > area.scrollTop + area.clientHeight - 5)
      area.scrollTop = row.offsetTop + row.offsetHeight - area.clientHeight + 5;
  };

  const highlight = (i: number, byKeyboard: boolean) => {
    keyboard.current = byKeyboard;
    setActive(i);
    reveal(i);
  };

  const show = () => {
    if (open) return;
    query.current.text = "";
    const el = menu.current;
    if (el && !el.matches(":popover-open")) {
      el.style.left = "0px";
      el.showPopover();
    }
    position();
    setActive(index);
    setOpen(true);
    requestAnimationFrame(() => reveal(index));
  };

  const close = () => setOpen(false);

  const commit = (i: number) => {
    const next = options[i];
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
    if (!next || next.value === selected || !native.current) return;
    // The native select takes the value and fires its own change, so a form around it hears it like any field.
    native.current.value = next.value;
    native.current.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const follow = useEffectEvent(() => position());

  // While open: close on an outside press or focus, follow scroll and resize, close if the trigger scrolls away.
  useEffect(() => {
    if (!open) return;
    const events = new AbortController();
    const opts = { capture: true, signal: events.signal };
    const box = trigger.current?.parentElement;
    const outside = (e: Event) => {
      if (box && !box.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside, opts);
    document.addEventListener("focusin", outside, opts);
    let frame = 0;
    const update = (e: Event) => {
      if (e.target === scroll.current || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!trigger.current?.getClientRects().length) setOpen(false);
        else follow();
      });
    };
    window.addEventListener("scroll", update, opts);
    window.addEventListener("resize", update, opts);
    window.visualViewport?.addEventListener("resize", update, opts);
    window.visualViewport?.addEventListener("scroll", update, opts);
    const visible = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setOpen(false);
    });
    if (trigger.current) visible.observe(trigger.current);
    return () => {
      events.abort();
      visible.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [open]);

  // After the fade out, the popover leaves the top layer. Reopening mid-fade reverses the same node.
  useEffect(() => {
    const el = menu.current;
    if (open || !el || !el.matches(":popover-open")) return;
    const fade = el.getAnimations().find((a) => (a as CSSTransition).transitionProperty === "opacity");
    const retire = () => {
      if (el.inert && el.matches(":popover-open")) el.hidePopover();
    };
    if (!fade) retire();
    else fade.finished.then(retire, retire);
  }, [open]);

  const handle = (key: string) => {
    const last = options.length - 1;
    if (key === "Escape") {
      if (!open) return false;
      close();
    } else if (key === "Enter" || key === " ") {
      if (open) commit(active);
      else show();
    } else if (key === "ArrowDown" || key === "ArrowUp") {
      if (!open) show();
      else highlight(clamp(active + (key === "ArrowDown" ? 1 : -1), 0, last), true);
    } else if (["Home", "End", "PageDown", "PageUp"].includes(key)) {
      show();
      highlight(key === "Home" || key === "PageUp" ? 0 : last, true);
    } else if (key.length === 1) {
      show();
      const now = performance.now();
      const letter = key.toLowerCase();
      const q = query.current;
      if (now - q.time > 650 || q.text === letter) q.text = "";
      q.time = now;
      q.text += letter;
      const start = (open ? active : index) + (q.text.length === 1 ? 1 : 0);
      for (let k = 0; k <= last; k++) {
        const i = (start + k) % options.length;
        if (options[i].label.toLowerCase().startsWith(q.text)) {
          highlight(i, true);
          break;
        }
      }
    } else return false;
    return true;
  };

  // Mouse opens on press; touch, keyboard and assistive technology open on click.
  const pressed = useRef(false);

  const nativeSelect = (
    <select
      ref={native}
      name={name}
      aria-label={label}
      defaultValue={value}
      key={value}
      hidden={enhanced}
      onChange={(e) => {
        setSelected(e.target.value);
        onCommit?.(e.target.value);
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
          {o.count === undefined ? "" : ` (${o.count.toLocaleString("en-US")})`}
        </option>
      ))}
    </select>
  );

  return (
    <span className="selectBox" data-pending={pending || undefined}>
      {nativeSelect}
      {!enhanced && <Chevron />}
      {enhanced && (
        <>
          <button
            ref={trigger}
            type="button"
            className="pickTrigger"
            role="combobox"
            aria-label={label}
            aria-controls={`${id}-list`}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-activedescendant={open ? `${id}-${active}` : undefined}
            onPointerDown={(e) => {
              pressed.current = e.isPrimary && e.pointerType === "mouse" && e.button === 0 && !e.ctrlKey;
              if (!pressed.current) return;
              e.preventDefault();
              trigger.current?.focus({ preventScroll: true });
              if (open) close();
              else show();
            }}
            onPointerCancel={() => (pressed.current = false)}
            onClick={(e) => {
              const handled = pressed.current && e.detail > 0;
              pressed.current = false;
              if (handled) return;
              if (open) close();
              else show();
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || (e.altKey && !["ArrowDown", "ArrowUp"].includes(e.key)))
                return;
              if (e.key === "Tab") {
                if (open) {
                  if (keyboard.current) commit(active);
                  else close();
                }
                return;
              }
              if (handle(e.key)) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
          >
            {prefix && <span className="pickPrefix">{prefix}</span>}
            <span className="pickText">{current?.label}</span>
            <Chevron />
          </button>
          <span
            ref={menu}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            className="pickMenu menuSurface"
            popover="manual"
            inert={!open}
            onMouseDown={(e) => e.preventDefault()}
            onPointerMove={(e) => {
              if (e.pointerType === "touch") return;
              const row = (e.target as HTMLElement).closest<HTMLElement>("[role=option]");
              const i = row ? Number(row.dataset.index) : -1;
              if (i >= 0 && i !== active) highlight(i, false);
            }}
            onClick={(e) => {
              e.preventDefault();
              const row = (e.target as HTMLElement).closest<HTMLElement>("[role=option]");
              if (row) commit(Number(row.dataset.index));
            }}
          >
            <span ref={scroll} className="pickScroll">
              {options.map((o, i) => (
                <span
                  key={o.value}
                  id={`${id}-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={i === index}
                  data-active={open && i === active ? "" : undefined}
                  className="pickOption"
                >
                  <span className="pickText">{o.label}</span>
                  {o.count !== undefined && <span className="pickCount">{o.count.toLocaleString("en-US")}</span>}
                  <Check />
                </span>
              ))}
            </span>
          </span>
        </>
      )}
    </span>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="chevron">
      <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
