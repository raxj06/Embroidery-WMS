import React from "react";

export function isEnterKey(e: React.KeyboardEvent) {
  return e.key === "Enter";
}

export function isEscapeKey(e: React.KeyboardEvent) {
  return e.key === "Escape";
}

export function isTabKey(e: React.KeyboardEvent) {
  return e.key === "Tab";
}
