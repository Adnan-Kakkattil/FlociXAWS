import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';

interface Props {
  /** Visible trigger content (icon and/or text). */
  trigger: ReactNode;
  /** Accessible name for the trigger button. */
  label: string;
  children: (close: () => void) => ReactNode;
  align?: 'left' | 'right';
  triggerClassName?: string;
  panelClassName?: string;
  /** Controlled open state, used for keyboard shortcuts. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  caret?: boolean;
}

/**
 * Header menu primitive: click outside or Escape closes, focus returns to the trigger.
 */
export function Popover({
  trigger, label, children, align = 'left', triggerClassName = '', panelClassName = '',
  open: controlled, onOpenChange, caret,
}: Props) {
  const [inner, setInner] = useState(false);
  const open = controlled ?? inner;
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const set = useCallback(
    (v: boolean, restoreFocus = false) => {
      setInner(v);
      onOpenChange?.(v);
      if (!v && restoreFocus) btnRef.current?.focus();
    },
    [onOpenChange],
  );

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) set(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        set(false, true);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, set]);

  return (
    <div className="gh-pop" ref={rootRef}>
      <button
        ref={btnRef}
        type="button"
        className={`gh-btn ${triggerClassName}`}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => set(!open)}
      >
        {trigger}
        {caret && <span className="gh-caret" aria-hidden="true">▾</span>}
      </button>
      {open && (
        <div id={panelId} role="dialog" aria-label={label} className={`gh-panel gh-panel-${align} ${panelClassName}`}>
          {children(() => set(false, true))}
        </div>
      )}
    </div>
  );
}
