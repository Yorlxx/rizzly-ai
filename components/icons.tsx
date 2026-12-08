import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function SparklesIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden {...props}>
      <path d="M11.2 2.8c.55 3.65 2.25 5.35 5.9 5.9-3.65.55-5.35 2.25-5.9 5.9-.55-3.65-2.25-5.35-5.9-5.9 3.65-.55 5.35-2.25 5.9-5.9Z" />
      <path
        d="M18.4 13.3c.3 1.95 1.2 2.85 3.15 3.15-1.95.3-2.85 1.2-3.15 3.15-.3-1.95-1.2-2.85-3.15-3.15 1.95-.3 2.85-1.2 3.15-3.15Z"
        opacity=".85"
      />
    </svg>
  );
}

export function ChatIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} className={className} {...props}>
      <path d="M20.5 11.6c0 3.9-3.55 7-7.95 7-.95 0-1.85-.15-2.7-.44L5.2 19.9l1-3.4a6.6 6.6 0 0 1-1.7-4.5c0-3.9 3.55-7 7.95-7s8.05 3.2 8.05 6.6Z" />
      <path d="M8.6 11.7h.01M12.5 11.7h.01M16.4 11.7h.01" strokeWidth={2.8} />
    </svg>
  );
}

export function StoryIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} className={className} {...props}>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.4" />
      <circle cx="12" cy="12" r="3.9" />
      <path d="M17.2 6.9h.01" strokeWidth={2.8} />
    </svg>
  );
}

export function PlusIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} strokeWidth={2.4} className={className} {...props}>
      <path d="M12 5.5v13M5.5 12h13" />
    </svg>
  );
}

export function XIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} strokeWidth={2.2} className={className} {...props}>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </svg>
  );
}

export function CopyIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} className={className} {...props}>
      <rect x="9" y="9" width="11.5" height="11.5" rx="3" />
      <path d="M15.2 5.8A2.8 2.8 0 0 0 12.4 3H6.3A3.3 3.3 0 0 0 3 6.3v6.1a2.8 2.8 0 0 0 2.8 2.8" />
    </svg>
  );
}

export function CheckIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} strokeWidth={2.6} className={className} {...props}>
      <path d="M4.8 12.5l4.6 4.6L19.4 6.8" />
    </svg>
  );
}

export function LockIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} className={className} {...props}>
      <rect x="4.5" y="10.2" width="15" height="10.3" rx="3" />
      <path d="M8.2 10.2V7.6a3.8 3.8 0 0 1 7.6 0v2.6" />
      <path d="M12 14.4v2" />
    </svg>
  );
}

export function ShieldIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} className={className} {...props}>
      <path d="M12 3.4l7 2.7v5c0 4.1-2.8 7.7-7 9.5-4.2-1.8-7-5.4-7-9.5v-5l7-2.7Z" />
      <path d="M8.9 11.9l2.1 2.1 4.3-4.3" />
    </svg>
  );
}

export function ClipboardIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} strokeWidth={1.9} className={className} {...props}>
      <rect x="5.4" y="4.4" width="13.2" height="16.2" rx="3" />
      <path d="M9.2 4.4V3.6a1.6 1.6 0 0 1 1.6-1.6h2.4a1.6 1.6 0 0 1 1.6 1.6v.8" />
      <path d="M9 11h6M9 15h4.2" />
    </svg>
  );
}

export function AlertIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} className={className} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.6v5.1" />
      <path d="M12 16.3h.01" strokeWidth={2.6} />
    </svg>
  );
}

export function LightbulbIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} strokeWidth={1.9} className={className} {...props}>
      <path d="M9.2 18.2h5.6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.4 10.94c.6.43.95 1.1.95 1.83v.43h4.9v-.43c0-.73.35-1.4.95-1.83A6 6 0 0 0 12 3Z" />
    </svg>
  );
}

export function ImageIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} className={className} {...props}>
      <rect x="3.2" y="4.4" width="17.6" height="15.2" rx="4" />
      <circle cx="8.6" cy="9.7" r="1.5" />
      <path d="M4.5 17.2l4.2-4.2a2.4 2.4 0 0 1 3.4 0l2.1 2.1 1.5-1.5a2.4 2.4 0 0 1 3.4 0l2.1 2.1" />
    </svg>
  );
}

export function SpinnerIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden {...props}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WandIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} strokeWidth={1.9} className={className} {...props}>
      <path d="M5 19l9.2-9.2M14.2 9.8l2.1 2.1" />
      <path d="M15 3.2l.55 1.75L17.3 5.5l-1.75.55L15 7.8l-.55-1.75L12.7 5.5l1.75-.55L15 3.2Z" />
      <path d="M20 10.4l.4 1.2 1.2.4-1.2.4-.4 1.2-.4-1.2-1.2-.4 1.2-.4.4-1.2Z" />
    </svg>
  );
}

export function HelpIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} className={className} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.2a2.5 2.5 0 0 1 4.9.6c0 1.7-2.5 2-2.5 3.6" />
      <path d="M12 17h.01" strokeWidth={2.7} />
    </svg>
  );
}

export function ChevronDownIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} strokeWidth={2.2} className={className} {...props}>
      <path d="M6 9.2l6 6 6-6" />
    </svg>
  );
}

export function SmartphoneIcon({ className, ...props }: IconProps) {
  return (
    <svg {...base} className={className} {...props}>
      <rect x="6.4" y="2.6" width="11.2" height="18.8" rx="3.2" />
      <path d="M10.3 5.6h3.4" />
      <path d="M11 18.2h2" strokeWidth={2.5} />
    </svg>
  );
}
