import React from "react";

export function getTouchPosition(e: React.TouchEvent) {
  const touch = e.touches[0];
  return {
    x: touch.clientX,
    y: touch.clientY
  };
}

export function isMultiTouch(e: React.TouchEvent) {
  return e.touches.length > 1;
}
