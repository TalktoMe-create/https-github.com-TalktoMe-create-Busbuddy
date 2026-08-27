import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, X } from 'lucide-react';
import { BusService, BusStopOption } from '../types';

interface SearchFilterProps {
  services: BusService[];
  allStops: BusStopOption[];
  selectedServiceNo: string;
  onSelectService: (serviceNo: string) => void;
  selectedStopNo: string;
  onSelectStop: (stopNo: string) => void;
  onEstimateArrivalTime: () => void;
}

export const SearchFilter: React.FC<SearchFilterProps> = ({
  services,
  allStops,
  selectedServiceNo,
  onSelectService,
  selectedStopNo,
  onSelectStop,
  onEstimateArrivalTime,
}) => {
  const [isServiceDropdownOpen, setIsServiceDropdownOpen] = useState(false);
  const [stopSearchQuery, setStopSearchQuery] = useState(selectedStopNo);
  const [isStopSuggestionsOpen, setIsStopSuggestionsOpen] = useState(false);

  const serviceDropdownRef = useRef<HTMLDivElement>(null);
  const stopDropdownRef = useRef<HTMLDivElement>(null);

  // Sync internal stop query if prop changes
  useEffect(() => {
    setStopSearchQuery(selectedStopNo);
  }, [selectedStopNo]);

  // Click outside to close dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        serviceDropdownRef.current &&
        !serviceDropdownRef.current.contains(event.target as Node)
      ) {
        setIsServiceDropdownOpen(false);
      }
      if (
        stopDropdownRef.current &&
        !stopDropdownRef.current.contains(event.target as Node)
      ) {
        setIsStopSuggestionsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredStops = allStops.filter((stop) => {
    const q = stopSearchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      stop.stopCode.toLowerCase().includes(q) ||
      stop.stopName.toLowerCase().includes(q) ||
      stop.roadName.toLowerCase().includes(q)
    );
  });

  const handleStopSelect = (stopCode: string) => {
    setStopSearchQuery(stopCode);
    onSelectStop(stopCode);
    setIsStopSuggestionsOpen(false);
  };

  const handleClearStop = () => {
    setStopSearchQuery('');
    onSelectStop('');
  };

  return (
    <div
      id="search-filter-card"
      className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 mb-8 transition-shadow hover:shadow-sm"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
        {/* Search by Service No. */}
        <div className="relative" ref={serviceDropdownRef}>
          <label className="block text-sm font-bold text-slate-800 mb-2">
            Search by Service No.
          </label>
          <button
            type="button"
            id="service-select-button"
            onClick={() => setIsServiceDropdownOpen(!isServiceDropdownOpen)}
            className="w-full flex items-center justify-between px-4 py-3 bg-white border border-slate-300 rounded-xl text-left text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#0f4c75] focus:border-transparent transition-all shadow-2xs hover:border-slate-400"
          >
            <div className="flex items-center space-x-2">
              <span className="text-base font-bold text-slate-900">
                {selectedServiceNo || 'Select Bus Service'}
              </span>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-slate-500 transition-transform duration-200 ${
                isServiceDropdownOpen ? 'transform rotate-180' : ''
              }`}
            />
          </button>

          {/* Service Dropdown Menu */}
          {isServiceDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-64 overflow-y-auto py-1.5 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Available Bus Routes
              </div>
              {services.map((service) => (
                <button
                  key={service.serviceNumber}
                  id={`select-service-${service.serviceNumber}`}
                  onClick={() => {
                    onSelectService(service.serviceNumber);
                    setIsServiceDropdownOpen(false);
                  }}
                  className={`w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors ${
                    selectedServiceNo === service.serviceNumber
                      ? 'bg-blue-50/70 text-[#0f4c75] font-bold'
                      : 'text-slate-700'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="inline-flex items-center justify-center w-8 h-7 bg-orange-500 text-white font-bold text-sm rounded-md shadow-2xs">
                      {service.serviceNumber}
                    </span>
                    <div>
                      <span className="text-sm font-semibold">
                        {service.directions[0].originName} → {service.directions[0].destinationName}
                      </span>
                      <span className="block text-xs text-slate-400 font-normal">
                        Operated by {service.operatorFullName}
                      </span>
                    </div>
                  </div>
                  {selectedServiceNo === service.serviceNumber && (
                    <Check className="w-4 h-4 text-[#0f4c75]" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search by Bus Stop No. */}
        <div className="relative" ref={stopDropdownRef}>
          <label className="block text-sm font-bold text-slate-800 mb-2">
            Search by Bus Stop No.
          </label>
          <div className="relative">
            <input
              type="text"
              id="stop-search-input"
              value={stopSearchQuery}
              onChange={(e) => {
                setStopSearchQuery(e.target.value);
                onSelectStop(e.target.value);
                setIsStopSuggestionsOpen(true);
              }}
              onFocus={() => setIsStopSuggestionsOpen(true)}
              placeholder="Select Stop No. (*optional)"
              className="w-full pl-4 pr-11 py-3 bg-white border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0f4c75] focus:border-transparent transition-all shadow-2xs text-sm font-medium hover:border-slate-400"
            />
            {stopSearchQuery ? (
              <button
                type="button"
                onClick={handleClearStop}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                <Search className="w-5 h-5" />
              </div>
            )}
          </div>

          {/* Bus Stop Suggestions Dropdown */}
          {isStopSuggestionsOpen && filteredStops.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-50 max-h-60 overflow-y-auto py-1.5 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Matching Bus Stops
              </div>
              {filteredStops.slice(0, 8).map((stop) => (
                <button
                  key={stop.stopCode}
                  id={`select-stop-${stop.stopCode}`}
                  onClick={() => handleStopSelect(stop.stopCode)}
                  className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center justify-between group transition-colors"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded border border-slate-200">
                        {stop.stopCode}
                      </span>
                      <span className="text-sm font-semibold text-slate-800 group-hover:text-[#0f4c75]">
                        {stop.stopName}
                      </span>
                    </div>
                    <span className="block text-xs text-slate-400 mt-0.5">
                      {stop.roadName} • Services: {stop.services.join(', ')}
                    </span>
                  </div>
                  {selectedStopNo === stop.stopCode && (
                    <Check className="w-4 h-4 text-[#0f4c75]" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Action Row - Estimate Arrival Time */}
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          id="estimate-arrival-btn"
          onClick={onEstimateArrivalTime}
          className="inline-flex items-center justify-center px-6 py-3 bg-[#0f4c75] hover:bg-[#0b3856] active:bg-[#082a42] text-white text-sm font-bold rounded-xl shadow-sm transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
        >
          Estimate Arrival Time
        </button>
      </div>
    </div>
  );
};
