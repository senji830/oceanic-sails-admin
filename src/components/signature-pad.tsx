"use client";

import React, { useRef, useState } from "react";

interface SignaturePadProps {
  captainName: string;
  signed: boolean;
  signatureStroke?: string;
  tokenHash?: string;
  signedAt?: string;
  onConfirmSignature: (dataUrlOrToken: string) => void;
}

export function SignaturePad({
  captainName,
  signed,
  signatureStroke,
  tokenHash,
  signedAt,
  onConfirmSignature,
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [hasStroke, setHasStroke] = useState(false);

  function getPos(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function startDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1F2F6B";
    setDrawing(true);
  }

  function moveDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStroke(true);
  }

  function endDraw() {
    setDrawing(false);
  }

  function clearPad() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  }

  function submitDrawnSignature() {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) return;
    onConfirmSignature(canvas.toDataURL("image/png"));
  }

  if (signed) {
    const hasDrawnImage = signatureStroke?.startsWith("data:image/");
    return (
      <div className="p-4 rounded-xl bg-[var(--ocean-success-bg)] border border-[var(--ocean-success-border)] text-[var(--ocean-success)] space-y-2 text-xs">
        <p className="font-bold text-sm">Pengesahan Digital Nahkoda Sah</p>
        {hasDrawnImage && (
          <div className="rounded-lg bg-white border border-[var(--ocean-success-border)] p-2 w-fit">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={signatureStroke}
              alt={`Tanda tangan digital ${captainName}`}
              width={200}
              height={64}
              className="h-14 w-auto object-contain"
            />
          </div>
        )}
        <p>Penanda tangan: {captainName}</p>
        <p className="font-mono">Token Verifikasi: {tokenHash || "OS-SIG-TERVERIFIKASI"}</p>
        {signedAt && (
          <p className="font-mono text-[11px]">
            Waktu Sah: {new Date(signedAt).toLocaleString("id-ID")}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-dashed border-[var(--ocean-border-strong)] bg-white p-2">
        <canvas
          ref={canvasRef}
          width={440}
          height={140}
          onPointerDown={startDraw}
          onPointerMove={moveDraw}
          onPointerUp={endDraw}
          onPointerCancel={endDraw}
          aria-label={`Area tanda tangan digital untuk ${captainName}`}
          className="w-full h-[130px] touch-none rounded-lg cursor-crosshair bg-[#F8FAFF]"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={clearPad}
          className="min-h-[40px] px-3.5 rounded-lg border border-[var(--ocean-border-strong)] text-xs font-semibold text-[var(--ocean-text)]"
        >
          Bersihkan Goresan
        </button>
        <button
          type="button"
          disabled={!hasStroke}
          onClick={submitDrawnSignature}
          className="min-h-[40px] px-4 rounded-lg bg-[#1F2F6B] hover:bg-[#172352] disabled:opacity-45 text-white text-xs font-bold"
        >
          Sahkan Tanda Tangan Goresan
        </button>
        {/* Alternatif single-tap aksesibel tanpa drag (WCAG 2.5.7) */}
        <button
          type="button"
          onClick={() => onConfirmSignature(`TOKEN-CAPTAIN-${captainName}`)}
          className="min-h-[40px] px-3.5 rounded-lg bg-[var(--ocean-teal-soft)] border border-[var(--ocean-border)] text-[var(--ocean-teal)] text-xs font-bold"
        >
          Sahkan via Token Flutter Nahkoda
        </button>
      </div>
    </div>
  );
}
