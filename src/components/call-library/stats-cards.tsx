import { Phone } from "lucide-react";

export function StatsCards() {
  return (
    <div className="flex items-center gap-4 self-stretch flex-wrap">
      {/* Total Calls Card */}
      <div className="self-stretch p-6 bg-white dark:bg-card rounded-md shadow-[0px_4px_6px_0px_rgba(0,0,0,0.09)] outline outline-1 outline-offset-[-1px] outline-slate-200 dark:outline-border inline-flex justify-between items-center flex-1 min-w-[200px]">
        <div className="flex justify-start items-center gap-2.5">
          <div className="size-6 relative overflow-hidden">
            <Phone className="size-5 absolute left-[2.11px] top-[2px] stroke-2 stroke-black dark:stroke-foreground fill-none" />
          </div>
          <div className="justify-start text-slate-900 dark:text-foreground text-xl font-semibold font-['Inter'] leading-7">
            Total calls
          </div>
          <div className="justify-start text-slate-900 dark:text-foreground text-3xl font-semibold font-['Inter'] leading-9">
            120
          </div>
        </div>
      </div>

      {/* Flags Card */}
      <div className="self-stretch p-6 bg-white dark:bg-card rounded-md shadow-[0px_4px_6px_0px_rgba(0,0,0,0.09)] outline outline-1 outline-offset-[-1px] outline-slate-200 dark:outline-border inline-flex justify-between items-center flex-1 min-w-[300px]">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="text-slate-900 dark:text-foreground text-xl font-semibold font-['Inter'] leading-7">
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
            <div className="text-slate-900 dark:text-foreground text-2xl font-semibold font-['Inter'] leading-8">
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
            <div className="text-slate-900 dark:text-foreground text-2xl font-semibold font-['Inter'] leading-8">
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
            <div className="text-slate-900 dark:text-foreground text-2xl font-semibold font-['Inter'] leading-8">
              12
            </div>
          </div>
        </div>
      </div>

      {/* Average Score Card */}
      <div className="self-stretch p-6 bg-white dark:bg-card rounded-md shadow-[0px_4px_6px_0px_rgba(0,0,0,0.09)] outline outline-1 outline-offset-[-1px] outline-slate-200 dark:outline-border inline-flex justify-between items-center flex-1 min-w-[200px]">
        <div className="flex justify-start items-center gap-2.5">
          <div className="justify-start text-slate-900 dark:text-foreground text-xl font-semibold font-['Inter'] leading-7">
            Average Score
          </div>
          <div className="justify-start text-slate-900 dark:text-foreground text-3xl font-semibold font-['Inter'] leading-9">
            78/100
          </div>
        </div>
      </div>
    </div>
  );
}
