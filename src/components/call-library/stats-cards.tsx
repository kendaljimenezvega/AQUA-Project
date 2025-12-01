export function StatsCards() {
  return (
    <div className="flex items-center gap-4 self-stretch flex-wrap">
      <div className="flex p-4 justify-between items-center flex-1 self-stretch rounded-md border border-border bg-card shadow-sm min-w-[200px]">
        <div className="flex items-center gap-2.5">
          <svg
            className="w-6 h-6"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M22 16.9201V19.9201C22.0011 20.1986 21.9441 20.4743 21.8325 20.7294C21.7209 20.9846 21.5573 21.2137 21.3521 21.402C21.1468 21.5902 20.9046 21.7336 20.6407 21.8228C20.3769 21.912 20.0974 21.9452 19.82 21.9201C16.7428 21.5857 13.787 20.5342 11.19 18.8501C8.77382 17.3148 6.72533 15.2663 5.18999 12.8501C3.49997 10.2413 2.44824 7.27109 2.11999 4.1801C2.095 3.90356 2.12787 3.62486 2.21649 3.36172C2.30512 3.09859 2.44756 2.85679 2.63476 2.65172C2.82196 2.44665 3.0498 2.28281 3.30379 2.17062C3.55777 2.05843 3.83233 2.00036 4.10999 2.0001H7.10999C7.5953 1.99532 8.06579 2.16718 8.43376 2.48363C8.80173 2.80008 9.04207 3.23954 9.10999 3.7201C9.23662 4.68016 9.47144 5.62282 9.80999 6.5301C9.94454 6.88802 9.97366 7.27701 9.8939 7.65098C9.81415 8.02494 9.62886 8.36821 9.35999 8.6401L8.08999 9.9101C9.51355 12.4136 11.5864 14.4865 14.09 15.9101L15.36 14.6401C15.6319 14.3712 15.9751 14.1859 16.3491 14.1062C16.7231 14.0264 17.1121 14.0556 17.47 14.1901C18.3773 14.5286 19.3199 14.7635 20.28 14.8901C20.7658 14.9586 21.2094 15.2033 21.5265 15.5776C21.8437 15.9519 22.0122 16.4297 22 16.9201Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-foreground"
            />
            <path
              d="M14.05 2C16.0883 2.21477 17.9922 3.1188 19.4469 4.56258C20.9016 6.00636 21.8199 7.90341 22.05 9.94"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-foreground"
            />
            <path
              d="M14.05 6C15.0335 6.19394 15.936 6.67903 16.6404 7.39231C17.3448 8.10559 17.8185 9.01413 18 10"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-foreground"
            />
          </svg>
          <div className="text-foreground font-inter text-xl font-semibold leading-7 tracking-[-0.1px]">
            Total calls
          </div>
          <div className="text-foreground font-inter text-[30px] font-semibold leading-9 tracking-[-0.225px]">
            120
          </div>
        </div>
      </div>

      <div className="flex p-4 justify-between items-center flex-1 self-stretch rounded-md border border-border bg-card shadow-sm min-w-[300px]">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="text-foreground font-inter text-xl font-semibold leading-7 tracking-[-0.1px]">
            Flags
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 relative">
              <svg
                className="absolute left-0.5 top-0.5"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM12.293 7.29297C12.6835 6.90248 13.3165 6.90246 13.707 7.29297C14.0975 7.68348 14.0975 8.31652 13.707 8.70703L9.70703 12.707C9.31652 13.0975 8.6835 13.0975 8.29297 12.707L6.29297 10.707C5.90244 10.3165 5.90244 9.68349 6.29297 9.29297C6.6835 8.90248 7.31652 8.90246 7.70703 9.29297L9 10.5859L12.293 7.29297Z"
                  fill="#009951"
                />
              </svg>
            </div>
            <div className="text-foreground font-inter text-2xl font-semibold leading-8 tracking-[-0.144px]">
              84
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 relative">
              <svg
                className="absolute left-0.5 top-0.5"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM10.0098 13C10.5621 13 11.0098 13.4477 11.0098 14C11.0098 14.5523 10.5621 15 10.0098 15H10C9.44771 15 9 14.5523 9 14C9 13.4477 9.44771 13 10 13H10.0098ZM10 5C10.5523 5 11 5.44772 11 6V10C11 10.5523 10.5523 11 10 11C9.44771 11 9 10.5523 9 10V6C9 5.44772 9.44771 5 10 5Z"
                  fill="#FC8600"
                />
              </svg>
            </div>
            <div className="text-foreground font-inter text-2xl font-semibold leading-8 tracking-[-0.144px]">
              24
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 relative">
              <svg
                className="absolute left-0.5 top-0.5"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM14 9C14.5523 9 15 9.44771 15 10C15 10.5523 14.5523 11 14 11H6C5.44772 11 5 10.5523 5 10C5 9.44771 5.44772 9 6 9H14Z"
                  fill="#EC221F"
                />
              </svg>
            </div>
            <div className="text-foreground font-inter text-2xl font-semibold leading-8 tracking-[-0.144px]">
              12
            </div>
          </div>
        </div>
      </div>

      <div className="flex p-4 justify-between items-center flex-1 self-stretch rounded-md border border-border bg-card shadow-sm min-w-[200px]">
        <div className="flex items-center gap-2">
          <div className="text-foreground font-inter text-xl font-semibold leading-7 tracking-[-0.1px]">
            Average Score
          </div>
          <div className="flex items-center gap-2.5">
            <div className="text-foreground font-inter text-[30px] font-semibold leading-9 tracking-[-0.225px]">
              78/100
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
