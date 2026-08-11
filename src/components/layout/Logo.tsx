import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }): JSX.Element {
  return (
    <span className={cn('inline-flex items-center gap-2 font-bold tracking-tight', className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white">
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {/* Sur mobile, ne garder que le mot-symbole pour laisser la place à la nav (voir MainLayout). */}
      <span className="text-slate-900">
        <span className="sm:hidden">Bâtiment</span>
        <span className="hidden sm:inline">
          Marketplace<span className="text-primary-600"> Bâtiment</span>
        </span>
      </span>
    </span>
  );
}
