import { useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

let openLockCount = 0;
let savedBodyOverflow = "";

function lockBodyScroll() {
  if (typeof document === "undefined") return;
  if (openLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  openLockCount += 1;
}

function unlockBodyScroll() {
  if (typeof document === "undefined") return;
  openLockCount = Math.max(0, openLockCount - 1);
  if (openLockCount === 0) {
    document.body.style.overflow = savedBodyOverflow;
  }
}

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute("disabled") && el.getAttribute("aria-hidden") !== "true"
  );
}

/**
 * Accessible dialog lifecycle hook:
 * - Locks body scroll (reference-counted for nested dialogs)
 * - Moves focus into the dialog on open
 * - Traps Tab / Shift+Tab inside the dialog when active
 * - Closes on Escape when active
 * - Restores focus to the triggering element on close
 */
export function useDialogFocus({
  isOpen,
  isActive = true,
  onClose,
  containerRef,
  initialFocusRef,
}) {
  const previousFocusRef = useRef(null);

  // Body scroll lock & focus save/restore across open -> close lifecycle
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    lockBodyScroll();

    const frameId = requestAnimationFrame(() => {
      const target =
        initialFocusRef?.current ||
        getFocusableElements(containerRef?.current)[0] ||
        containerRef?.current;
      if (target && typeof target.focus === "function") {
        target.focus();
      }
    });

    return () => {
      cancelAnimationFrame(frameId);
      unlockBodyScroll();

      const returnFocusTarget = previousFocusRef.current;
      if (
        returnFocusTarget &&
        returnFocusTarget.isConnected &&
        typeof returnFocusTarget.focus === "function"
      ) {
        returnFocusTarget.focus();
      }
      previousFocusRef.current = null;
    };
  }, [isOpen, containerRef, initialFocusRef]);

  // Escape & Tab focus trapping only while this dialog is the topmost active layer
  useEffect(() => {
    if (!isOpen || !isActive) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose?.();
        return;
      }

      if (event.key !== "Tab") return;

      const container = containerRef?.current;
      if (!container) return;

      const focusables = getFocusableElements(container);
      if (focusables.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !container.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !container.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isActive, onClose, containerRef]);
}
