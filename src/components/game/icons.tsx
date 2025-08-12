import type { SVGProps } from 'react';
import { cn } from "@/lib/utils";

export const PlayerIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 16" fill="currentColor" {...props}>
    <path d="M12 0L10 4H14L12 0Z" />
    <path d="M4 12H20V16H18V14H6V16H4V12Z" />
    <path d="M6 6H18V12H6V6Z" />
    <path d="M8 8H16V10H8V8Z" />
  </svg>
);

export const AlienIcon = ({ type = 1, ...props }: SVGProps<SVGSVGElement> & { type: number }) => {
  switch(type) {
    case 1: // Squiddy
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
          <path d="M6 4h12v2H6z M4 8h16v2H4z M6 12h2v4H6z M16 12h2v4h1v2h-2v-2h-1v-2h-2v2H9v-2H7v2H4v-2h2v-4z M10 12h4v2h-4z M12 18h4v2h-4z"/>
        </svg>
      );
    case 2: // Crabby
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
          <path d="M4 4h2v2H4z M18 4h2v2h-2z M6 6h12v2H6z M4 8h2v6H4z M18 8h2v6h-2z M8 8h8v2H8z M6 14h2v2H6z M16 14h2v2h-2z M8 16h8v2H8z"/>
        </svg>
      );
    case 3: // Skully
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
          <path d="M8 4h8v2H8z M6 6h12v10H6z M8 8h2v2H8z M14 8h2v2h-2z M10 10h4v4h-4z M8 18h2v2H8z M14 18h2v2h-2z"/>
        </svg>
      );
  }
};

export const ShieldBlock = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("bg-accent", className)} {...props} />
);
