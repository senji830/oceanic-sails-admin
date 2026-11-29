"use client";

import React from "react";
import { createPortal } from "react-dom";

/**
 * Merender dialog langsung ke document.body agar position: fixed
 * selalu berpusat pada viewport dan tidak terjebak di dalam elemen bertansformasi.
 */
export function ModalPortal({ children }: { children: React.ReactNode }) {
  if (typeof document === "undefined") return null;
  return createPortal(children, document.body);
}
