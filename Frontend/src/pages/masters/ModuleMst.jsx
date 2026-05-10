import React, { useState } from "react";
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import AdminLayout from '../admin/AdminLayout';
import { useAdminNavigationContext } from '../admin/AdminNavigationContext';
import SearchableUrlDropdown from '../../components/common/SearchableUrlDropdown';

const ModuleMst = () => {
  /* ================= NAVIGATION REFRESH ================= */
  const { refreshNavigation } = useAdminNavigationContext();
  
  /* ================= DATA FETCHING ================= */
  // useCrud now automatically extracts the array from the response
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("engine-module/");

  /* ================= UI STATES ================= */
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedModule, setSelectedModule] = useState(null);

  /* ================= TABLE LOGIC (GENERIC) ================= */
  const { 
    search, setSearch, 
    currentPage, setCurrentPage, 
    itemsPerPage, setItemsPerPage, 
    paginatedData, 
    effectiveItemsPerPage, 
    filteredData 
  } = useTable(data);

  const [formData, setFormData] = useState({ 
    module_code: "", 
    module_name: "", 
    url: "", 
    icon: "", 
    status: 1 
  });
  
  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= HELPERS ================= */
  const showModal = (message, type = "success") => setModal({ message, visible: true, type });
  
  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedModule(null);
    setFormData({ module_code: "", module_name: "", url: "", icon: "", status: 1 });
  };

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    let result;
    
    if (isEdit) {
      // Update Endpoint
      result = await updateItem(`engine-module/update/${formData.module_code}/`, formData);
      if (result.success) {
        showModal("Module updated successfully!");
        refreshNavigation(); // Refresh sidebar navigation
      }
    } else {
      // Create Endpoint
      result = await createItem(`engine-module/create/`, formData);
      if (result.success) {
        showModal("Module created successfully!");
        refreshNavigation(); // Refresh sidebar navigation
      }
    }
    
    if (result.success) {
      resetForm();
    } else {
      // If 401 occurs, the interceptor handles redirect, otherwise we show error
      showModal(result.error || "Operation failed!", "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedModule) return;

    const result = await deleteItem(`engine-module/delete/${selectedModule.module_code}/`);
    
    if (result.success) {
      showModal("Module deleted successfully!");
      refreshNavigation(); // Refresh sidebar navigation
      setSelectedModule(null);
    } else {
      showModal(result.error || "Delete failed!", "error");
    }
  };

  if (loading) return (
    <AdminLayout>
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
    <div className="container-fluid py-4 px-4">
      {/* NOTIFICATION MODAL */}
      {modal.visible && (
        <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.5)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content shadow border-0 text-center p-4">
                <div className={`mb-3 ${modal.type === "success" ? "text-success" : "text-danger"}`}>
                  <i className={`bi ${modal.type === "success" ? "bi-check-circle-fill" : "bi-x-circle-fill"}`} style={{ fontSize: "3rem" }}></i>
                </div>
                <h5 className="fw-bold">{modal.type === "success" ? "Success" : "Error"}</h5>
                <p className="text-muted small">{modal.message}</p>
                <button className="btn btn-success w-100 rounded-pill" onClick={() => setModal({ ...modal, visible: false })}>OK</button>
            </div>
          </div>
        </div>
      )}
      <ConfirmDeleteModal visible={showConfirm} onConfirm={() => { setShowConfirm(false); handleDelete(); }} onCancel={() => setShowConfirm(false)} />

      {/* PAGE HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4 bg-surface p-3 rounded shadow-sm border-start border-success border-4">
        <div>
          <h4 className="fw-bold mb-0 text-success">Module Master</h4>
        </div>
        {!showForm && (
          <div className="d-flex gap-2">
            <button className="btn btn-success btn-sm px-3" onClick={() => setShowForm(true)}>+ Add New</button>
            {selectedModule && (
              <>
                <button 
                  className="btn btn-warning btn-sm px-3" 
                  onClick={() => { 
                    setFormData({ ...selectedModule }); 
                    setIsEdit(true); 
                    setShowForm(true); 
                  }}
                >Edit</button>
                <button className="btn btn-danger btn-sm px-3" onClick={() => setShowConfirm(true)}>Delete</button>
              </>
            )}
          </div>
        )}
      </div>

      {/* FORM SECTION */}
      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-transparent border-0 pt-4 px-4">
            <h5 className="fw-bold text-success mb-0">{isEdit ? "Edit Module" : "New Module"}</h5>
          </div>
          <div className="card-body p-4">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Module Code</label>
                <input className="form-control text-uppercase" value={formData.module_code} disabled={isEdit} required onChange={(e) => setFormData({ ...formData, module_code: e.target.value.toUpperCase() })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Module Name</label>
                <input className="form-control" value={formData.module_name} required onChange={(e) => setFormData({ ...formData, module_name: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">URL Path</label>
                <SearchableUrlDropdown
                  value={formData.url}
                  onChange={(url) => setFormData({ ...formData, url })}
                  placeholder="Select or type URL path"
                  allowCustom={true}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Icon Class (Bootstrap)</label>
                <input className="form-control" value={formData.icon} onChange={(e) => setFormData({ ...formData, icon: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Status</label>
                <select className="form-select" value={formData.status} onChange={(e) => setFormData({ ...formData, status: Number(e.target.value) })}>
                  <option value={1}>Active</option>
                  <option value={0}>Inactive</option>
                </select>
              </div>
              <div className="col-12 text-end border-top pt-3 mt-4">
                <button type="submit" className="btn btn-success me-2">{isEdit ? "Update" : "Save"}</button>
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TABLE SECTION */}
      {!showForm && (
        <div className="card border-0 shadow-sm">
          <TableToolbar 
            itemsPerPage={itemsPerPage} 
            setItemsPerPage={setItemsPerPage} 
            search={search} 
            setSearch={setSearch} 
            setCurrentPage={setCurrentPage} 
          />

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light text-muted small fw-bold text-uppercase">
                <tr>
                  <th width="50" className="ps-4"></th>
                  <th>Module Code</th>
                  <th>Module Name</th>
                  <th>URL Path</th>
                  <th>Icon</th>
                  <th className="text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((m) => (
                    <tr 
                      key={m.module_code} 
                      onClick={() => setSelectedModule(selectedModule?.module_code === m.module_code ? null : m)} 
                      style={{ cursor: 'pointer' }}
                      className={selectedModule?.module_code === m.module_code ? "table-success-light" : ""}
                    >
                      <td className="ps-4">
                        <input type="checkbox" className="form-check-input" checked={selectedModule?.module_code === m.module_code} readOnly />
                      </td>
                        <td>{m.module_code}</td>
                        <td>{m.module_name}</td>
                        <td>{m.path || m.url}</td> {/* Handle dynamic field name if needed */}
                        <td>{m.icon}</td>
                      <td className="text-center">
                        <span className={`badge rounded-pill ${m.status === 1 ? 'bg-success text-white' : 'bg-danger text-white'} px-3`}>
                          {m.status === 1 ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-5 text-muted">No records found matching your search.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <BootstrapPagination 
            totalEntries={filteredData.length} 
            itemsPerPage={effectiveItemsPerPage} 
            currentPage={currentPage} 
            setCurrentPage={setCurrentPage} 
          />
        </div>
      )}
    </div>
    </AdminLayout>
  );
};

export default ModuleMst;
