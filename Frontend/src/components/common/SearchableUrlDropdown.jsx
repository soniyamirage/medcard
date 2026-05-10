import React, { useState, useEffect, useRef, useCallback } from "react";
import api from "../../utils/domain";

/**
 * SearchableUrlDropdown - Reusable dropdown for selecting URLs from the available routes API.
 * 
 * Features:
 * - Fetches all available routes from /api/available-routes/
 * - Searchable with real-time filtering
 * - Groups routes by section (admin, provider, subscriber, dynamic)
 * - Supports custom/manual URL entry
 * - Both existing and newly added routes automatically appear
 * 
 * Props:
 *   value       - Current URL value
 *   onChange     - Callback when URL is selected: (url) => void
 *   placeholder  - Placeholder text (default: "Select URL")
 *   allowCustom  - Allow typing a custom URL not in the list (default: true)
 *   disabled     - Disable the dropdown (default: false)
 *   sectionFilter - Filter routes by section: "admin" | "provider" | "subscriber" | null for all
 */
const SearchableUrlDropdown = ({
  value = "",
  onChange,
  placeholder = "Select URL",
  allowCustom = true,
  disabled = false,
  sectionFilter = null,
}) => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Fetch available routes from backend
  const fetchRoutes = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("available-routes/");
      if (res.data && res.data.success) {
        setRoutes(res.data.routes || []);
      }
    } catch (err) {
      console.error("Failed to fetch available routes:", err);
      setRoutes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter routes based on search term and section filter
  const filteredRoutes = routes.filter((route) => {
    const matchesSearch =
      !searchTerm ||
      route.path.toLowerCase().includes(searchTerm.toLowerCase()) ||
      route.label.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSection = !sectionFilter || route.section === sectionFilter;

    return matchesSearch && matchesSection;
  });

  // Group routes by section for organized display
  const groupedRoutes = filteredRoutes.reduce((groups, route) => {
    const section = route.section || "other";
    if (!groups[section]) groups[section] = [];
    groups[section].push(route);
    return groups;
  }, {});

  const sectionLabels = {
    admin: "Admin Routes",
    provider: "Provider Routes",
    subscriber: "Subscriber Routes",
    dynamic: "Custom / Dynamic Routes",
    other: "Other Routes",
  };

  const sectionOrder = ["admin", "provider", "subscriber", "dynamic", "other"];

  const handleSelect = (path) => {
    onChange(path);
    setIsOpen(false);
    setSearchTerm("");
  };

  const handleClear = () => {
    onChange("");
    setIsOpen(false);
    setSearchTerm("");
  };

  return (
    <div ref={dropdownRef} className="position-relative">
      {/* Trigger Button */}
      <div
        className={`form-select d-flex align-items-center justify-content-between ${disabled ? "bg-light" : ""}`}
        style={{ cursor: disabled ? "not-allowed" : "pointer", minHeight: "38px" }}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <span className={value ? "text-dark" : "text-muted"}>
          {value || placeholder}
        </span>
        {loading && (
          <span className="spinner-border spinner-border-sm ms-2" role="status" />
        )}
      </div>

      {/* Dropdown Panel */}
      {isOpen && !disabled && (
        <div
          className="position-absolute w-100 bg-white border rounded shadow-sm"
          style={{ zIndex: 1050, maxHeight: "350px", overflowY: "auto", top: "100%", left: 0 }}
        >
          {/* Search Input */}
          <div className="p-2 border-bottom sticky-top bg-white">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search routes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              autoFocus
            />
          </div>

          {/* Clear Selection */}
          <div
            className="dropdown-item py-2 px-3 text-muted border-bottom"
            style={{ cursor: "pointer" }}
            onClick={handleClear}
          >
            <em>-- Clear Selection --</em>
          </div>

          {/* Grouped Route Options */}
          {sectionOrder.map((section) => {
            const sectionRoutes = groupedRoutes[section];
            if (!sectionRoutes || sectionRoutes.length === 0) return null;

            return (
              <div key={section}>
                <div className="px-3 py-1 bg-light text-muted small fw-bold text-uppercase border-bottom">
                  {sectionLabels[section] || section}
                </div>
                {sectionRoutes.map((route) => (
                  <div
                    key={route.path}
                    className={`dropdown-item py-2 px-3 d-flex justify-content-between align-items-center ${
                      value === route.path ? "bg-success text-white" : ""
                    }`}
                    style={{ cursor: "pointer" }}
                    onClick={() => handleSelect(route.path)}
                  >
                    <div>
                      <div className="small fw-medium">{route.path}</div>
                      <div className={`small ${value === route.path ? "text-white-50" : "text-muted"}`}>
                        {route.label}
                      </div>
                    </div>
                    {route.source !== "registered" && (
                      <span className={`badge ${value === route.path ? "bg-white text-success" : "bg-secondary bg-opacity-10 text-secondary"} ms-2`}>
                        {route.source}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            );
          })}

          {/* No results */}
          {filteredRoutes.length === 0 && !allowCustom && (
            <div className="dropdown-item py-3 px-3 text-center text-muted">
              No routes found matching "{searchTerm}"
            </div>
          )}

          {/* Custom URL entry */}
          {allowCustom && searchTerm && !routes.some((r) => r.path === searchTerm) && (
            <div
              className="dropdown-item py-2 px-3 border-top text-primary"
              style={{ cursor: "pointer" }}
              onClick={() => handleSelect(searchTerm)}
            >
              <i className="bi bi-plus-circle me-2"></i>
              Use custom URL: <strong>{searchTerm}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchableUrlDropdown;
