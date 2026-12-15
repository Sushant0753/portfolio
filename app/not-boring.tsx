"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import { channels } from "./channels";
import { shatter } from "./shatter";
import { playClick, startBuzz } from "./tv-sound";

const TV_LANDS_AT_MS = 650;
const MAX_VOLUME = 10;
const pad = (n: number) => String(n).padStart(3, "0");
const volumeBar = (v: number) => "█".repeat(v) + "░".repeat(MAX_VOLUME - v);
const noChannel = { title: "No channel", linkLabel: "No link for this channel" };
const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

function Speaker() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 6h3l4-3.5v11L5 10H2z" />
    </svg>
  );
}

type Osd = { text: string; kind: "channel" | "volume" | "info" };

export function NotBoring({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const debris = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const osdTimer = useRef<number>(0);
  const bufferTimer = useRef<number>(0);
  const lastChannel = useRef(0);
  const [channel, setChannel] = useState(0);
  const [buffering, setBuffering] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(7);
  const [osd, setOsd] = useState<Osd | null>({ text: pad(1), kind: "channel" });
  const [now, setNow] = useState(() => new Date());
  const [qr, setQr] = useState<{ link: string; svg: string } | null>(null);

  const current = channels[channel] ?? noChannel;
  const level = muted ? 0 : volume / MAX_VOLUME;
  const noSignal = !buffering && !current.video;
  const buzz = useRef<ReturnType<typeof startBuzz> | null>(null);
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  useEffect(() => {
    const el = dialog.current;
    const host = debris.current;
    const page = document.querySelector(".portfolio");
    if (!el || !host || !page) return;

    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el.open) el.showModal();
    // Clones appear exactly over the originals, then the originals hide in the same frame.
    const stop = reduceMotion ? () => {} : shatter(page, host, TV_LANDS_AT_MS * 0.7);
    document.documentElement.classList.add("not-boring-on");
    const hideOsd = window.setTimeout(() => setOsd(null), 2500);

    return () => {
      stop();
      window.clearTimeout(hideOsd);
      window.clearTimeout(osdTimer.current);
      window.clearTimeout(bufferTimer.current);
      document.documentElement.classList.remove("not-boring-on");
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // The TV and the remote each sway in 3D toward the cursor, only while the cursor is over them.
  useEffect(() => {
    const el = dialog.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sway = [
      { node: el.querySelector<HTMLElement>(".nb-tv"), vars: ["--tx", "--ty"], tx: 0, ty: 0, x: 0, y: 0 },
      { node: el.querySelector<HTMLElement>(".nb-remote"), vars: ["--rx", "--ry"], tx: 0, ty: 0, x: 0, y: 0 },
    ];
    let frame = 0;
    const step = () => {
      let moving = false;
      for (const s of sway) {
        s.x += (s.tx - s.x) * 0.1;
        s.y += (s.ty - s.y) * 0.1;
        s.node?.style.setProperty(s.vars[0], s.x.toFixed(4));
        s.node?.style.setProperty(s.vars[1], s.y.toFixed(4));
        if (Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > 0.001) moving = true;
      }
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const aim = (event: PointerEvent | null) => {
      for (const s of sway) {
        if (event && s.node?.contains(event.target as Node)) {
          const rect = s.node.getBoundingClientRect();
          s.tx = Math.max(-1, Math.min(1, (event.clientX - rect.left - rect.width / 2) / (rect.width / 2)));
          s.ty = Math.max(-1, Math.min(1, (event.clientY - rect.top - rect.height / 2) / (rect.height / 2)));
        } else {
          s.tx = 0;
          s.ty = 0;
        }
      }
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onMove = (event: PointerEvent) => aim(event);
    const onLeave = () => aim(null);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!noSignal) return;
    const sound = startBuzz();
    buzz.current = sound;
    return () => {
      sound.stop();
      buzz.current = null;
    };
  }, [noSignal]);

  useEffect(() => {
    buzz.current?.setLevel(level);
  }, [level, noSignal]);

  useEffect(() => {
    if (video.current) video.current.volume = volume / MAX_VOLUME;
  }, [volume, channel, buffering]);

  useEffect(() => {
    const link = current.link;
    if (!link) return;
    const url = new URL(link, window.location.origin).href;
    let cancelled = false;
    QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#0d0d0d", light: "#ffffff" } }).then((svg) => {
      if (!cancelled) setQr({ link, svg });
    });
    return () => {
      cancelled = true;
    };
  }, [current.link]);

  function showOsd(text: string, kind: Osd["kind"] = "channel") {
    setOsd({ text, kind });
    window.clearTimeout(osdTimer.current);
    osdTimer.current = window.setTimeout(() => setOsd(null), 2000);
  }

  function tune(next: number) {
    tuneTo((next + channels.length) % channels.length);
  }

  function tuneTo(target: number) {
    if (target === channel) return showOsd(pad(target + 1));
    lastChannel.current = channel;
    setChannel(target);
    setBuffering(true);
    showOsd(pad(target + 1));
    window.clearTimeout(bufferTimer.current);
    bufferTimer.current = window.setTimeout(() => setBuffering(false), 650);
  }

  function changeVolume(delta: number) {
    const next = Math.min(MAX_VOLUME, Math.max(0, volume + delta));
    setVolume(next);
    setMuted(false);
    showOsd(`VOL ${volumeBar(next)}`, "volume");
  }

  function toggleMute() {
    setMuted(!muted);
    showOsd(muted ? `VOL ${volumeBar(volume)}` : "MUTE", "volume");
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const key = event.key;
    if (/^(Arrow(Left|Right|Up|Down)|[0-9m+-])$/.test(key)) playClick(1);
    if (key === "ArrowRight") tune(channel + 1);
    else if (key === "ArrowLeft") tune(channel - 1);
    else if (key === "ArrowUp" || key === "+") changeVolume(1);
    else if (key === "ArrowDown" || key === "-") changeVolume(-1);
    else if (key === "m") toggleMute();
    else if (/^[0-9]$/.test(key)) tuneTo((Number(key) + 9) % 10);
  }

  const close = () => dialog.current?.close();
  const volumeUp = () => changeVolume(1);
  const volumeDown = () => changeVolume(-1);

  return createPortal(
    <dialog
      ref={dialog}
      className="nb-dialog"
      aria-label="Not Boring Mode"
      onKeyDown={onKeyDown}
      onClose={onClose}
    >
      <div className="nb-backdrop" />
      <div className="nb-debris" ref={debris} aria-hidden="true" />

      <button type="button" className="nb-close" aria-label="Close Not Boring Mode" onClick={close}>
        <span aria-hidden="true">×</span>
      </button>

      <div className="nb-tv">
        <svg className="nb-defs" width="0" height="0" aria-hidden="true" focusable="false">
          <clipPath id="nb-glass-clip" clipPathUnits="objectBoundingBox">
            <path d="M0.08,0.025 Q0.5,0 0.92,0.025 Q0.985,0.04 0.99,0.1 Q1,0.5 0.99,0.9 Q0.985,0.96 0.92,0.975 Q0.5,1 0.08,0.975 Q0.015,0.96 0.01,0.9 Q0,0.5 0.01,0.1 Q0.015,0.04 0.08,0.025 Z" />
          </clipPath>
        </svg>
        <div className="nb-tube" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} style={{ "--i": i + 1 } as React.CSSProperties} />
          ))}
        </div>
        <div className="nb-cabinet">
          <div className="nb-recess">
            <div className="nb-glass" key={`${channel}-${buffering}`}>
              {buffering ? (
                <div className="nb-static nb-buffering">BUFFERING</div>
              ) : current.video ? (
                <video ref={video} src={current.video} autoPlay loop playsInline muted={muted} />
              ) : (
                <div className="nb-static">
                  <span>NO SIGNAL</span>
                  <small>{current.title}</small>
                </div>
              )}
              {osd && (
                <div className={`nb-osd nb-osd-${osd.kind}`} aria-hidden="true">
                  {osd.text}
                </div>
              )}
            </div>
          </div>

        </div>
        <div className="nb-base">
          <div className="nb-strip" onClickCapture={() => playClick(1)}>
            <div className="nb-controls">
              <button type="button" className="nb-btn" aria-label="Volume down" onClick={volumeDown}>
                <Speaker />−
              </button>
              <button type="button" className="nb-btn" aria-label="Volume up" onClick={volumeUp}>
                <Speaker />+
              </button>
              <button type="button" className="nb-btn" aria-label={muted ? "Unmute" : "Mute"} aria-pressed={muted} onClick={toggleMute}>
                <Speaker />×
              </button>
              <button type="button" className="nb-btn" aria-label="Previous channel" onClick={() => tune(channel - 1)}>
                CH▼
              </button>
              <button type="button" className="nb-btn" aria-label="Next channel" onClick={() => tune(channel + 1)}>
                CH▲
              </button>
              <button type="button" className="nb-btn" aria-label="Previous channel (recall)" onClick={() => tuneTo(lastChannel.current)}>
                ↺
              </button>
              <div className="nb-time" role="timer" aria-label="Current time">
                <small>TIME</small>
                <strong>
                  {hours}
                  <span className="nb-colon">:</span>
                  {minutes}
                </strong>
              </div>
              <button type="button" className="nb-btn nb-power-btn" aria-label="Power off (close)" onClick={close}>
                ⏻
              </button>
            </div>
            <span className="nb-led" aria-hidden="true" />
          </div>
        </div>
        <div className="nb-tv-foot">
          <span className="nb-brand">SUSHANT</span>
          <span className="nb-channel-title" aria-live="polite">{pad(channel + 1)} · {current.title}</span>
        </div>
      </div>

      <aside className="nb-qr" aria-label={current.linkLabel}>
        {current.link && qr?.link === current.link ? (
          <div className="nb-qr-code" dangerouslySetInnerHTML={{ __html: qr.svg }} />
        ) : (
          <div className="nb-qr-code nb-qr-empty">Link coming soon</div>
        )}
        <p>{current.linkLabel}</p>
      </aside>

      <aside className="nb-remote" aria-label="Remote control" onClickCapture={() => playClick(1)}>
        <div className="nb-remote-top">
          <button type="button" className="nb-power" aria-label="Power off (close)" onClick={close}>⏻</button>
          <button type="button" aria-label={muted ? "Unmute" : "Mute"} aria-pressed={muted} onClick={toggleMute}>MUTE</button>
        </div>
        <div className="nb-keys">
          {digits.map((key) => (
            <button type="button" key={key} onClick={() => tuneTo(Number(key) - 1)}>
              {key}
            </button>
          ))}
          <button type="button" aria-label="Previous channel (recall)" onClick={() => tuneTo(lastChannel.current)}>↺</button>
          <button type="button" onClick={() => tuneTo(9)}>0</button>
          <button type="button" aria-label="Show channel info" onClick={() => showOsd(pad(channel + 1))}>i</button>
        </div>
        <div className="nb-rockers">
          <div role="group" aria-label="Volume">
            <button type="button" aria-label="Volume up" onClick={volumeUp}>+</button>
            <span>VOL</span>
            <button type="button" aria-label="Volume down" onClick={volumeDown}>−</button>
          </div>
          <div role="group" aria-label="Channel">
            <button type="button" aria-label="Next channel" onClick={() => tune(channel + 1)}>▲</button>
            <span>CH</span>
            <button type="button" aria-label="Previous channel" onClick={() => tune(channel - 1)}>▼</button>
          </div>
        </div>
      </aside>
    </dialog>,
    document.body,
  );
}
