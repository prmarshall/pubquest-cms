"use client";

import { useState, useEffect, useRef } from "react";
import { venuesApi, Venue } from "@/lib/api";
import Button from "@/components/Button";

interface VenueSelectorProps {
  selectedVenueId?: number;
  selectedVenueName?: string;
  onSelect: (venue: Venue | null) => void;
  label?: string;
  className?: string;
}

interface VenueMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function VenueSelector({
  selectedVenueId,
  selectedVenueName,
  onSelect,
  label = "Venue",
  className = "",
}: VenueSelectorProps) {
  const [search, setSearch] = useState("");
  const [localSearch, setLocalSearch] = useState("");
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<VenueMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const limit = 20;

  // Load initial data
  useEffect(() => {
    fetchVenues();
  }, [page, search]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(localSearch);
      setPage(1); // Reset to page 1 on search
    }, 400);

    return () => clearTimeout(timer);
  }, [localSearch]);

  const fetchVenues = async () => {
    try {
      setLoading(true);
      const response = await venuesApi.getAll({
        page,
        limit,
        search: search || undefined,
      });

      const venuesData = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];

      setVenues(venuesData);

      // Set meta from response if available
      if (response.data.meta) {
        setMeta(response.data.meta);
      }
    } catch (err) {
      console.error("Failed to load venues:", err);
      setVenues([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (venue: Venue | null) => {
    setSelectedVenue(venue);
    onSelect(venue);
  };

  const startCount = (meta.page - 1) * meta.limit + 1;
  const endCount = Math.min(meta.page * meta.limit, meta.total);

  return (
    <div className={`${className}`}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
      </label>

      {/* Selected venue display */}
      {selectedVenue && (
        <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-md flex justify-between items-center">
          <div>
            <div className="font-medium text-gray-900 dark:text-gray-100">
              {selectedVenue.name}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              ID: {selectedVenue.id}
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleSelect(null)}
            className="px-3 py-1 text-xs bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Clear
          </button>
        </div>
      )}

      {/* Search input */}
      <div className="mb-3">
        <input
          type="text"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Search venues by name or category..."
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
            bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
            focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
        />
      </div>

      {/* Venues list */}
      <div className="border border-gray-300 dark:border-gray-600 rounded-md overflow-hidden">
        {loading && (
          <div className="px-3 py-8 text-center text-gray-500 dark:text-gray-400">
            Loading venues...
          </div>
        )}

        {!loading && venues.length === 0 && (
          <div className="px-3 py-8 text-center text-gray-500 dark:text-gray-400">
            {search
              ? `No venues found matching "${search}"`
              : "No venues available"}
          </div>
        )}

        {!loading && venues.length > 0 && (
          <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-96 overflow-y-auto">
            {venues.map((venue) => (
              <button
                key={venue.id}
                type="button"
                onClick={() => handleSelect(venue)}
                className={`w-full px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors
                  ${selectedVenueId === venue.id ? "bg-blue-50 dark:bg-blue-900/30" : "bg-white dark:bg-gray-800"}
                `}
              >
                <div className="font-medium text-gray-900 dark:text-gray-100">
                  {venue.name}
                  <span className="ml-1 text-xs text-gray-400 dark:text-gray-500">
                    #{venue.id}
                  </span>
                </div>
                {venue.category && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {venue.category}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && meta.total > 0 && (
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <Button
            onClick={() => setPage((old) => Math.max(old - 1, 1))}
            disabled={page === 1}
            variant="secondary"
            type="button"
            className="text-xs"
          >
            ← Previous
          </Button>

          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 px-3 py-1 rounded-full border border-gray-200 dark:border-gray-700">
            Showing {startCount}-{endCount} of {meta.total}
          </span>

          <Button
            onClick={() => setPage((old) => old + 1)}
            disabled={page >= meta.totalPages}
            variant="secondary"
            type="button"
            className="text-xs"
          >
            Next →
          </Button>
        </div>
      )}
    </div>
  );
}
