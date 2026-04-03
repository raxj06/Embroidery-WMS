import React from "react";

export function isLeftClick(e: React.MouseEvent) {
  return e.button === 0;
}

export function isRightClick(e: React.MouseEvent) {
  return e.button === 2;
}

export function isMiddleClick(e: React.MouseEvent) {
  return e.button === 1;
}
