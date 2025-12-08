import { useState, useEffect } from "react";
import { Save, Trash2, Edit2, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSavedFiltersStore } from "@/store/useSavedFiltersStore";
import { useCallStore } from "@/store/useCallStore";
import type { CallFilters } from "@/types";

/**
 * US32: Save Filters Button Component
 * Standalone button for saving current filters (can be placed anywhere)
 */
export function SaveFiltersButton() {
  const { filters } = useCallStore();
  const { saveFilter, error, clearError } = useSavedFiltersStore();
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [filterName, setFilterName] = useState("");

  // Clear error when dialog closes
  useEffect(() => {
    if (!saveDialogOpen) {
      clearError();
    }
  }, [saveDialogOpen, clearError]);

  const hasActiveFilters = (): boolean => {
    const { page, page_size, ...restFilters } = filters;
    return Object.keys(restFilters).length > 0 &&
           Object.values(restFilters).some(v => {
             if (v === undefined || v === null || v === "") return false;
             if (Array.isArray(v)) return v.length > 0;
             return true;
           });
  };

  const handleSaveFilter = () => {
    if (!filterName.trim()) {
      return;
    }

    const filterId = saveFilter(filterName, filters);
    if (filterId) {
      setFilterName("");
      setSaveDialogOpen(false);
      // Announce to screen readers
      const announcement = document.createElement("div");
      announcement.setAttribute("role", "status");
      announcement.setAttribute("aria-live", "polite");
      announcement.className = "sr-only";
      announcement.textContent = `Filter "${filterName}" saved successfully`;
      document.body.appendChild(announcement);
      setTimeout(() => document.body.removeChild(announcement), 1000);
    }
  };

  return (
    <>
      <Button
        onClick={() => setSaveDialogOpen(true)}
        disabled={!hasActiveFilters()}
        variant="outline"
        size="sm"
        aria-label="Save current filters"
      >
        <Save className="h-4 w-4 mr-2" />
        Save Filters
      </Button>

      {/* Save Filter Dialog */}
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Current Filters</DialogTitle>
            <DialogDescription>
              Save your current filter configuration as a preset for quick access later.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="filter-name">Filter Name</Label>
              <Input
                id="filter-name"
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                placeholder="e.g., High Priority Calls"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filterName.trim()) {
                    handleSaveFilter();
                  }
                }}
                aria-label="Filter name"
                autoFocus
              />
            </div>
            {error && (
              <div className="text-sm text-destructive" role="alert">
                {error}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setSaveDialogOpen(false);
                setFilterName("");
                clearError();
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveFilter}
              disabled={!filterName.trim()}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/**
 * US32: Saved Filters Component
 * Allows users to apply, rename, and delete filter presets
 */
export function SavedFilters() {
  const { setFilters } = useCallStore();
  const {
    savedFilters,
    error,
    loadSavedFilters,
    deleteFilter,
    renameFilter,
    clearError,
  } = useSavedFiltersStore();

  const [manageDialogOpen, setManageDialogOpen] = useState(false);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [selectedFilterId, setSelectedFilterId] = useState<string | null>(null);
  const [filterToRename, setFilterToRename] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  // Load saved filters on mount
  useEffect(() => {
    loadSavedFilters();
  }, [loadSavedFilters]);

  // Clear error when dialogs close
  useEffect(() => {
    if (!manageDialogOpen && !renameDialogOpen) {
      clearError();
    }
  }, [manageDialogOpen, renameDialogOpen, clearError]);

  const handleApplyFilter = (filterId: string) => {
    const savedFilter = savedFilters.find((f) => f.id === filterId);
    if (savedFilter) {
      // Apply all filter values from saved filter
      setFilters(savedFilter.filters);
      // Announce to screen readers
      const announcement = document.createElement("div");
      announcement.setAttribute("role", "status");
      announcement.setAttribute("aria-live", "polite");
      announcement.className = "sr-only";
      announcement.textContent = `Applied filter "${savedFilter.name}"`;
      document.body.appendChild(announcement);
      setTimeout(() => document.body.removeChild(announcement), 1000);
    }
  };

  const handleDeleteFilter = (filterId: string) => {
    if (deleteFilter(filterId)) {
      if (selectedFilterId === filterId) {
        setSelectedFilterId(null);
      }
      // Announce to screen readers
      const announcement = document.createElement("div");
      announcement.setAttribute("role", "status");
      announcement.setAttribute("aria-live", "polite");
      announcement.className = "sr-only";
      announcement.textContent = "Filter deleted";
      document.body.appendChild(announcement);
      setTimeout(() => document.body.removeChild(announcement), 1000);
    }
  };

  const handleRenameStart = (filterId: string) => {
    const filter = savedFilters.find((f) => f.id === filterId);
    if (filter) {
      setFilterToRename(filterId);
      setRenameValue(filter.name);
      setRenameDialogOpen(true);
    }
  };

  const handleRenameConfirm = () => {
    if (filterToRename && renameValue.trim()) {
      if (renameFilter(filterToRename, renameValue)) {
        setRenameDialogOpen(false);
        setFilterToRename(null);
        setRenameValue("");
        // Announce to screen readers
        const announcement = document.createElement("div");
        announcement.setAttribute("role", "status");
        announcement.setAttribute("aria-live", "polite");
        announcement.className = "sr-only";
        announcement.textContent = "Filter renamed";
        document.body.appendChild(announcement);
        setTimeout(() => document.body.removeChild(announcement), 1000);
      }
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Apply Saved Filter Dropdown - Only show when filters exist */}
      {savedFilters.length > 0 && (
        <Select
          value={selectedFilterId || ""}
          onValueChange={(value) => {
            setSelectedFilterId(value);
            handleApplyFilter(value);
          }}
        >
          <SelectTrigger
            className="w-[200px]"
            aria-label="Apply saved filter"
          >
            <SelectValue placeholder="Apply saved filter" />
          </SelectTrigger>
          <SelectContent>
            {savedFilters.map((filter) => (
              <SelectItem key={filter.id} value={filter.id}>
                {filter.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* Manage Filters Button - Only show when filters exist */}
      {savedFilters.length > 0 && (
        <Button
          onClick={() => setManageDialogOpen(true)}
          variant="outline"
          size="sm"
          aria-label="Manage saved filters"
        >
          <Filter className="h-4 w-4 mr-2" />
          Manage
        </Button>
      )}

      {/* Manage Filters Dialog */}
      <Dialog open={manageDialogOpen} onOpenChange={setManageDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Manage Saved Filters</DialogTitle>
            <DialogDescription>
              Rename or delete your saved filter presets.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4 max-h-[400px] overflow-y-auto">
            {savedFilters.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No saved filters
              </p>
            ) : (
              savedFilters.map((filter) => (
                <div
                  key={filter.id}
                  className="flex items-center justify-between p-3 border rounded-md"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{filter.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Created {new Date(filter.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRenameStart(filter.id)}
                      aria-label={`Rename filter ${filter.name}`}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteFilter(filter.id)}
                      aria-label={`Delete filter ${filter.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
          {error && (
            <div className="text-sm text-destructive" role="alert">
              {error}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setManageDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rename Filter Dialog */}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Filter</DialogTitle>
            <DialogDescription>
              Enter a new name for this filter preset.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rename-filter-name">Filter Name</Label>
              <Input
                id="rename-filter-name"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && renameValue.trim()) {
                    handleRenameConfirm();
                  }
                }}
                aria-label="New filter name"
                autoFocus
              />
            </div>
            {error && (
              <div className="text-sm text-destructive" role="alert">
                {error}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRenameDialogOpen(false);
                setFilterToRename(null);
                setRenameValue("");
                clearError();
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRenameConfirm}
              disabled={!renameValue.trim()}
            >
              Rename
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

