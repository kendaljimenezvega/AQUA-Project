import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Hourglass, Trash2, ChevronDown } from "lucide-react";

interface ImportCallsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  files?: Array<{
    id: string;
    callDate: string;
    duration: string;
    agent: string;
    project: string;
    status: "Ready" | "Queued";
    fileId?: string; // File ID (callId) from upload
  }>;
}

export function ImportCallsModal({
  open,
  onOpenChange,
  files = [],
}: ImportCallsModalProps) {
  const [provider, setProvider] = useState<string>("");
  const [fromDate, setFromDate] = useState<string>("");
  const [fromTime, setFromTime] = useState<string>("00:00:00");
  const [toDate, setToDate] = useState<string>("");
  const [toTime, setToTime] = useState<string>("00:00:00");

  const handleImport = () => {
    // Dead code - just for visual behavior
    console.log("Import calls", {
      provider,
      fromDate,
      fromTime,
      toDate,
      toTime,
      files,
    });
    onOpenChange(false);
  };

  const handleRemoveFile = (id: string) => {
    // Dead code - just for visual behavior
    console.log("Remove file", id);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[760px] max-w-[760px] p-6 gap-4">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-foreground">
            Upload Audio Files
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {/* Provider Selection */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-900 dark:text-foreground">
              Provider
            </label>
            <Select value={provider} onValueChange={setProvider}>
              <SelectTrigger className="w-full px-3 py-2 bg-white dark:bg-background border border-slate-300 dark:border-border rounded-md">
                <SelectValue placeholder="Select Provider..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="provider1">Provider 1</SelectItem>
                <SelectItem value="provider2">Provider 2</SelectItem>
                <SelectItem value="provider3">Provider 3</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date and Time Range */}
          <div className="flex items-start gap-4">
            {/* From Date/Time */}
            <div className="flex gap-4">
              <div className="flex flex-col gap-3">
                <label className="px-1 text-sm font-medium text-foreground">
                  From
                </label>
                <div className="h-9 px-3 py-2 bg-background rounded-md shadow-sm border border-border flex items-center gap-2">
                  <Input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="border-0 p-0 h-auto text-sm font-normal text-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
                    placeholder="Select a date"
                  />
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <label className="px-1 text-sm font-medium text-foreground">
                  Time
                </label>
                <Input
                  type="time"
                  step="1"
                  value={fromTime}
                  onChange={(e) => setFromTime(e.target.value)}
                  className="w-28 h-9 px-3 py-1 bg-background rounded-md shadow-sm border border-border text-sm font-normal text-foreground"
                />
              </div>
            </div>

            {/* To Date/Time */}
            <div className="flex gap-4">
              <div className="flex flex-col gap-3">
                <label className="px-1 text-sm font-medium text-foreground">
                  To
                </label>
                <div className="h-9 px-3 py-2 bg-background rounded-md shadow-sm border border-border flex items-center gap-2">
                  <Input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="border-0 p-0 h-auto text-sm font-normal text-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
                    placeholder="Select a date"
                  />
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <label className="px-1 text-sm font-medium text-foreground">
                  Time
                </label>
                <Input
                  type="time"
                  step="1"
                  value={toTime}
                  onChange={(e) => setToTime(e.target.value)}
                  className="w-28 h-9 px-3 py-1 bg-background rounded-md shadow-sm border border-border text-sm font-normal text-foreground"
                />
              </div>
            </div>
          </div>

          {/* Files Selected Section */}
          <div className="flex flex-col gap-2">
            <div className="text-sm font-bold text-foreground">
              Files Selected:
            </div>
            <div className="border border-border rounded-md overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-b border-border">
                    <TableHead className="w-9 h-12 p-3">
                      <div className="text-sm font-bold text-muted-foreground">
                        #
                      </div>
                    </TableHead>
                    <TableHead className="w-36 h-12 p-3">
                      <div className="text-sm font-bold text-muted-foreground">
                        Call Date
                      </div>
                    </TableHead>
                    <TableHead className="w-20 h-12 p-3">
                      <div className="text-sm font-bold text-muted-foreground">
                        Duration
                      </div>
                    </TableHead>
                    <TableHead className="w-44 h-12 p-3">
                      <div className="text-sm font-bold text-muted-foreground">
                        Agent
                      </div>
                    </TableHead>
                    <TableHead className="w-24 h-12 p-3">
                      <div className="text-sm font-bold text-muted-foreground">
                        Project
                      </div>
                    </TableHead>
                    <TableHead className="w-24 h-12 p-3">
                      <div className="text-sm font-bold text-muted-foreground">
                        Status
                      </div>
                    </TableHead>
                    <TableHead className="w-20 h-12 p-3">
                      <div className="text-sm font-bold text-muted-foreground">
                        Actions
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {files.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="p-4 text-center text-sm text-muted-foreground">
                        No files to import
                      </TableCell>
                    </TableRow>
                  ) : (
                    files.map((file, index) => (
                    <TableRow
                      key={file.id}
                      className="hover:bg-transparent border-b border-border"
                    >
                      <TableCell className="p-3">
                        <div className="text-sm font-normal text-foreground">
                          {index + 1}
                        </div>
                      </TableCell>
                      <TableCell className="p-3">
                        <div className="text-sm font-normal text-foreground">
                          {file.callDate}
                        </div>
                      </TableCell>
                      <TableCell className="p-3">
                        <div className="text-sm font-normal text-foreground">
                          {file.duration}
                        </div>
                      </TableCell>
                      <TableCell className="p-3">
                        <div className="text-sm font-normal text-foreground">
                          {file.agent}
                        </div>
                      </TableCell>
                      <TableCell className="p-3">
                        <div className="text-sm font-normal text-foreground">
                          {file.project}
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5">
                          {file.status === "Ready" ? (
                            <>
                              <svg
                                width="18"
                                height="13"
                                viewBox="0 0 18 13"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M16.2929 0.292893C16.6834 -0.0976311 17.3164 -0.0976311 17.707 0.292893C18.0975 0.683418 18.0975 1.31643 17.707 1.70696L6.70696 12.707C6.31643 13.0975 5.68342 13.0975 5.29289 12.707L0.292893 7.70696C-0.0976311 7.31643 -0.0976311 6.68342 0.292893 6.29289C0.683418 5.90237 1.31643 5.90237 1.70696 6.29289L5.99992 10.5859L16.2929 0.292893Z"
                                  fill="#009951"
                                />
                              </svg>
                              <div className="text-sm font-normal text-foreground">
                                Ready
                              </div>
                            </>
                          ) : (
                            <>
                              <Hourglass className="h-6 w-6 text-slate-500" />
                              <div className="text-sm font-normal text-foreground">
                                Queued
                              </div>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <button
                          onClick={() => handleRemoveFile(file.id)}
                          className="flex items-center justify-center hover:opacity-70"
                          aria-label={`Remove file ${file.id}`}
                        >
                          <Trash2 className="h-6 w-6 text-slate-500" />
                        </button>
                      </TableCell>
                    </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end items-center gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 bg-white dark:bg-background border border-slate-200 dark:border-border text-slate-900 dark:text-foreground hover:bg-accent"
            >
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              className="px-4 py-2 bg-slate-900 dark:bg-foreground text-white dark:text-background hover:bg-slate-800 dark:hover:bg-foreground/90"
            >
              Import Calls
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
