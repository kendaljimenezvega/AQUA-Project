export function AnomalyBadge({ type }: { type: "moderate" | "critical" }) {
  if (type === "moderate") {
    return (
      <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border border-amber-400">
        <svg className="w-4 h-4" viewBox="0 0 15 15" fill="none">
          <path
            d="M7.33301 0C11.383 0 14.6668 3.28307 14.667 7.33301C14.667 11.3831 11.3831 14.667 7.33301 14.667C3.28307 14.6668 0 11.383 0 7.33301C0.000175678 3.28318 3.28318 0.000175681 7.33301 0ZM7.33301 9.33301C6.96497 9.33318 6.66699 9.63192 6.66699 10C6.66699 10.3681 6.96497 10.6668 7.33301 10.667H7.33984C7.70803 10.667 8.00684 10.3682 8.00684 10C8.00684 9.63181 7.70803 9.33301 7.33984 9.33301H7.33301ZM7.33301 4C6.96497 4.00018 6.66699 4.29891 6.66699 4.66699V7.33301C6.66699 7.70109 6.96497 7.99982 7.33301 8C7.7012 8 8 7.7012 8 7.33301V4.66699C8 4.2988 7.7012 4 7.33301 4Z"
            fill="#FC8600"
          />
        </svg>
        <span className="text-xs font-medium text-amber-600 leading-3">
          Moderate
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border border-red-500">
      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
        <g clipPath="url(#clip0)">
          <path
            d="M7.99951 0.666687C12.0495 0.666687 15.3333 3.94976 15.3335 7.99969C15.3335 12.0498 12.0496 15.3337 7.99951 15.3337C3.94957 15.3335 0.666504 12.0497 0.666504 7.99969C0.66668 3.94986 3.94968 0.666863 7.99951 0.666687ZM5.3335 7.33368C4.96542 7.33368 4.66668 7.63165 4.6665 7.99969C4.6665 8.36788 4.96531 8.66669 5.3335 8.66669H10.6665C11.0347 8.66669 11.3335 8.36788 11.3335 7.99969C11.3333 7.63165 11.0346 7.33368 10.6665 7.33368H5.3335Z"
            fill="#EC221F"
          />
        </g>
        <defs>
          <clipPath id="clip0">
            <rect width="16" height="16" fill="white" />
          </clipPath>
        </defs>
      </svg>
      <span className="text-xs font-medium text-red-600 leading-3">Critical</span>
    </div>
  );
}


