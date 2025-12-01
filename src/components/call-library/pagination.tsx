export function Pagination() {
  return (
    <div className="flex py-3 justify-center items-center gap-2 self-stretch bg-background">
      <div className="flex justify-center items-center gap-2">
        <div className="flex h-10 px-4 pr-2.5 justify-center items-center gap-1 rounded-md hover:bg-accent cursor-pointer">
          <svg className="w-4 h-4" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-foreground"/>
          </svg>
          <div className="text-foreground font-inter text-sm font-medium leading-5 tracking-0">
            Previous
          </div>
        </div>

        <div className="flex w-10 h-10 justify-center items-center rounded-md hover:bg-accent cursor-pointer">
          <div className="text-foreground font-inter text-sm font-medium leading-5 tracking-0">
            1
          </div>
        </div>

        <div className="flex w-10 h-10 justify-center items-center rounded-md border border-border bg-card">
          <div className="text-foreground font-inter text-sm font-medium leading-5 tracking-0">
            2
          </div>
        </div>

        <div className="flex w-9 h-9 p-0 justify-center items-center gap-0 rounded-md">
          <svg className="w-6 h-6 flex-shrink-0" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 12.25V11.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-foreground"/>
            <path d="M12 12.25V11.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-foreground"/>
            <path d="M8 12.25V11.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-foreground"/>
          </svg>
        </div>

        <div className="flex h-10 px-4 pl-2.5 justify-center items-center gap-1 rounded-md hover:bg-accent cursor-pointer">
          <div className="text-foreground font-inter text-sm font-medium leading-5 tracking-0">
            Next
          </div>
          <svg className="w-4 h-4" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-foreground"/>
          </svg>
        </div>
      </div>
    </div>
  )
}
