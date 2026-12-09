// Keeps the message box in view at the bottom of the screen, above the phone navigation bar.
export function ChatDock({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 -mx-4 mt-6 border-t border-hairline bg-paper px-4 py-3 md:bottom-0">
      {children}
    </div>
  );
}
