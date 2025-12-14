export type CallDetailTab = "summary" | "transcript" | "overrides";

export function CallDetailTabs({
  activeTab,
  setActiveTab,
  isReadOnly,
}: {
  activeTab: CallDetailTab;
  setActiveTab: (tab: CallDetailTab) => void;
  isReadOnly: boolean;
}) {
  return (
    <div
      role="tablist"
      aria-label="Call detail sections"
      className="p-[5px] bg-muted rounded-md inline-flex justify-start items-start"
    >
      <div
        role="tab"
        tabIndex={activeTab === "summary" ? 0 : -1}
        aria-selected={activeTab === "summary"}
        aria-controls="summary-tabpanel"
        id="summary-tab"
        onClick={() => setActiveTab("summary")}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setActiveTab("summary");
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            setActiveTab("transcript");
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            if (isReadOnly) {
              // Wrap to last tab (Transcript) in read-only mode
              setActiveTab("transcript");
            } else {
              setActiveTab("overrides");
            }
          }
        }}
        data-state={activeTab === "summary" ? "selected" : "unselected"}
        className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
          activeTab === "summary" ? "bg-card" : ""
        }`}
      >
        <div
          className={`text-sm font-medium font-['Inter'] leading-5 ${
            activeTab === "summary"
              ? "text-foreground"
              : "text-muted-foreground"
          }`}
        >
          Summary
        </div>
      </div>

      <div
        role="tab"
        tabIndex={activeTab === "transcript" ? 0 : -1}
        aria-selected={activeTab === "transcript"}
        aria-controls="transcript-tabpanel"
        id="transcript-tab"
        onClick={() => setActiveTab("transcript")}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setActiveTab("transcript");
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            if (isReadOnly) {
              // Wrap to first tab (Summary) in read-only mode
              setActiveTab("summary");
            } else {
              setActiveTab("overrides");
            }
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            setActiveTab("summary");
          }
        }}
        data-state={activeTab === "transcript" ? "selected" : "unselected"}
        className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
          activeTab === "transcript" ? "bg-card" : ""
        }`}
      >
        <div
          className={`text-sm font-medium font-['Inter'] leading-5 ${
            activeTab === "transcript"
              ? "text-foreground"
              : "text-muted-foreground"
          }`}
        >
          Transcript
        </div>
      </div>

      {!isReadOnly && (
        <div
          role="tab"
          tabIndex={activeTab === "overrides" ? 0 : -1}
          aria-selected={activeTab === "overrides"}
          aria-controls="overrides-tabpanel"
          id="overrides-tab"
          onClick={() => setActiveTab("overrides")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setActiveTab("overrides");
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              setActiveTab("summary");
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              setActiveTab("transcript");
            }
          }}
          data-state={activeTab === "overrides" ? "selected" : "unselected"}
          className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
            activeTab === "overrides" ? "bg-card" : ""
          }`}
        >
          <div
            className={`text-sm font-medium font-['Inter'] leading-5 ${
              activeTab === "overrides"
                ? "text-foreground"
                : "text-muted-foreground"
            }`}
          >
            Overrides
          </div>
        </div>
      )}
    </div>
  );
}

