import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api, { get_domain } from "../../utils/domain"; 

/**
 * 1. Centralized Domain Export
 */
export const domain = get_domain();
export const API_BASE = `${domain}/api/`;

/**
 * 2. Smart Generic Hook for Fetching Data & CRUD Operations
 */
export const useCrud = (endpoint) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoint);
      
      let result = [];

      // Logic to find the array in the response automatically
      if (Array.isArray(res.data)) {
        result = res.data;
      } 
      else if (res.data?.results && Array.isArray(res.data.results)) {
        result = res.data.results;
      }
      else if (res.data && typeof res.data === 'object') {
        const knownKeys = ['engine_activities', 'engine_modules', 'engine_submodules'];
        const foundKey = knownKeys.find(key => res.data[key] && Array.isArray(res.data[key]));
        
        if (foundKey) {
          result = res.data[foundKey];
        } else {
          // Fallback: Just find the FIRST key that contains an array
          const dynamicKey = Object.keys(res.data).find(key => Array.isArray(res.data[key]));
          result = dynamicKey ? res.data[dynamicKey] : [];
        }
      }

      setData(result);
    } catch (error) {
      console.error(`CRUD Fetch Error (${endpoint}):`, error);
      
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        navigate("/admin/login");
      }
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint, navigate]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Generic Create
  const createItem = async (createEndpoint, payload) => {
    try {
      const res = await api.post(createEndpoint, payload);
      await refresh(); 
      return { success: true, data: res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Creation failed" };
    }
  };

  // Generic Update
  const updateItem = async (updateEndpoint, payload) => {
    try {
      const res = await api.put(updateEndpoint, payload);
      await refresh(); 
      return { success: true, data: res.data };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Update failed" };
    }
  };

  // Generic Delete
  const deleteItem = async (deleteEndpoint) => {
    try {
      await api.delete(deleteEndpoint);
      await refresh(); 
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Delete failed" };
    }
  };

  return { data, loading, refresh, createItem, updateItem, deleteItem };
};

/**
 * 3. Generic Hook for Table Logic (Search, Pagination)
 */
export const useTable = (data, initialItemsPerPage = 10) => {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(initialItemsPerPage);

  const filteredData = (Array.isArray(data) ? data : []).filter((item) => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    // Generic filter: checks all string/number properties
    return Object.values(item).some(val => 
      val !== null && val !== undefined && String(val).toLowerCase().includes(searchLower)
    );
  });

  const effectiveItemsPerPage = itemsPerPage >= 9999 ? filteredData.length || 1 : itemsPerPage;
  const startIndex = (currentPage - 1) * effectiveItemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + effectiveItemsPerPage);

  return {
    search, setSearch,
    currentPage, setCurrentPage,
    itemsPerPage, setItemsPerPage,
    filteredData,
    paginatedData,
    effectiveItemsPerPage,
    startIndex
  };
};

/**
 * 4. Reusable Table Toolbar (Search + Items Per Page)
 */
export const TableToolbar = ({ itemsPerPage, setItemsPerPage, search, setSearch, setCurrentPage }) => {
  return (
    <div className="bg-surface p-3 rounded-top border-bottom d-flex justify-content-between align-items-center">
      <div className="d-flex align-items-center gap-2">
        <span className="small text-muted">Show</span>
        <select 
          className="form-select form-select-sm w-auto" 
          value={itemsPerPage >= 9999 ? "all" : itemsPerPage} 
          onChange={(e) => { 
            const val = e.target.value;
            setItemsPerPage(val === "all" ? 9999 : Number(val)); 
            setCurrentPage(1); 
          }}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value="all">All</option>
        </select>
        <span className="small text-muted">entries</span>
      </div>
      <div className="text-end">
        <div className="d-flex align-items-center gap-2">
          <span className="small text-muted">Search:</span>
          <input 
            className="form-control form-control-sm d-inline-block w-auto" 
            value={search} 
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} 
            placeholder="Type to search..."
          />
        </div>
      </div>
    </div>
  );
};

/**
 * 5. Reusable Bootstrap Pagination Component
 */
export const BootstrapPagination = ({ totalEntries, itemsPerPage, currentPage, setCurrentPage }) => {
  const totalPages = Math.ceil(totalEntries / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;

  // Auto-correct page if it goes out of bounds
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages, setCurrentPage]);

  return (
    <div className="card-footer bg-surface border-top p-3 d-flex justify-content-between align-items-center">
      <small className="text-muted fw-medium">
        Showing {totalEntries === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + itemsPerPage, totalEntries)} of {totalEntries} entries
      </small>
      <nav>
        <ul className="pagination pagination-sm mb-0">
          <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
            <button className="page-link shadow-none" onClick={() => setCurrentPage(currentPage - 1)}>Previous</button>
          </li>
          
          {[...Array(totalPages)].map((_, i) => (
            <li key={i} className={`page-item ${currentPage === i + 1 ? "active" : ""}`}>
              <button className="page-link shadow-none" onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
            </li>
          ))}
          
          <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
            <button className="page-link shadow-none" onClick={() => setCurrentPage(currentPage + 1)}>Next</button>
          </li>
        </ul>
      </nav>
    </div>
  );
};

/**
 * 6. Reusable Confirm Delete Modal
 */
export const ConfirmDeleteModal = ({ visible, onConfirm, onCancel, message }) => {
  if (!visible) return null;
  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.6)", zIndex: 1055 }}>
      <div className="modal-dialog modal-dialog-centered modal-sm">
        <div className="modal-content shadow border-0 text-center p-4">
          <div className="mb-3 text-danger">
            <i className="bi bi-exclamation-triangle-fill" style={{ fontSize: "3rem" }}></i>
          </div>
          <h5 className="fw-bold">Confirm Delete</h5>
          <p className="text-muted small">{message || "Are you sure you want to delete this record? This action cannot be undone."}</p>
          <div className="d-flex gap-2 mt-2">
            <button className="btn btn-danger w-50 rounded-pill" onClick={onConfirm}>Delete</button>
            <button className="btn btn-secondary w-50 rounded-pill" onClick={onCancel}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
};
