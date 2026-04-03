import React from "react";

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function preventDefault(e: React.SyntheticEvent) {
  e.preventDefault();
}
