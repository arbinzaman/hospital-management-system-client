import React from "react";
import { MdSearch, MdClose } from "react-icons/md";
import { toast } from "react-toastify";

const SearchFilterBar = ({
  options = [],
  selectedKey,
  value,
  onKeyChange,
  onValueChange,
  onSearch,
  onClear,
  isActiveSearch,
  dropdownMap = {},
  placeholder = "Search...",
}) => {
  const activeDropdownOptions = dropdownMap[selectedKey] || null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedKey || !value) {
      toast.error("Please select a filter field and enter a search value");
      return;
    }
    onSearch();
  };

  return (
    <div className="space-y-2.5">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
      >
        <select
          value={selectedKey}
          onChange={(e) => {
            onKeyChange(e.target.value);
            onValueChange("");
          }}
          className="hms-select sm:w-44 py-2 text-xs font-semibold bg-slate-50"
        >
          <option value="">Filter by...</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {activeDropdownOptions ? (
          <select
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            className="hms-select sm:w-44 py-2 text-xs font-medium"
          >
            <option value="">Choose value...</option>
            {activeDropdownOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            placeholder={placeholder}
            className="hms-input sm:w-52 py-2 text-xs"
          />
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            className="hms-btn-dark py-2 px-3.5 text-xs flex-1 sm:flex-initial"
          >
            <MdSearch className="w-4 h-4" />
            <span>Search</span>
          </button>
          {isActiveSearch && (
            <button
              type="button"
              onClick={onClear}
              className="hms-btn-outline py-2 px-3 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
              title="Clear filter"
            >
              <MdClose className="w-4 h-4" />
              <span className="sm:hidden">Clear</span>
            </button>
          )}
        </div>
      </form>

      {isActiveSearch && (
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          <span>
            Filtered by <strong className="capitalize">{selectedKey}</strong>:{" "}
            <strong>{value}</strong>
          </span>
          <button
            type="button"
            onClick={onClear}
            className="text-emerald-700 hover:text-rose-600 font-bold"
            aria-label="Clear filter"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchFilterBar;
