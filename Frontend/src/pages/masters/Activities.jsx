import React, { useState } from "react";
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import AdminLayout from '../admin/AdminLayout';
import { useAdminNavigationContext } from '../admin/AdminNavigationContext';
import SearchableUrlDropdown from '../../components/common/SearchableUrlDropdown';

const Activities = () => {
  /* ================= NAVIGATION REFRESH ================= */
  const { refreshNavigation } = useAdminNavigationContext();
  
  /* ================= DATA FETCHING ================= */
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("engine-activity/");
  const { data: modules } = useCrud("engine-module/");
  const { data: submodules } = useCrud("engine-submodule/");

  /* ================= UI STATES ================= */
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  /* ================= TABLE LOGIC ================= */
  const { 
    search, setSearch, 
    currentPage, setCurrentPage, 
    itemsPerPage, setItemsPerPage, 
    paginatedData, 
    effectiveItemsPerPage, 
    filteredData 
  } = useTable(data);

  const [formData, setFormData] = useState({
    activity_code: "",
    activity_name: "",
    module_code: "",
    submodule_code: "",
    url: "",
    status: 1,
  });

  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= HELPERS ================= */
  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedActivity(null);
    setFormData({
      activity_code: "",
      activity_name: "",
      module_code: "",
      submodule_code: "",
      url: "",
      status: 1,
    });
  };

  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    let result;

    if (isEdit) {
      // Backend now handles updated_on and updated_by automatically
      result = await updateItem(`engine-activity/update/${formData.activity_code}/`, formData);
      if (result.success) {
        showModal("Activity updated successfully!");
        refreshNavigation(); // Refresh sidebar navigation
      }
    } else {
      // Backend now handles created_on and created_by automatically
      result = await createItem(`engine-activity/create/`, formData);
      if (result.success) {
        showModal("Activity created successfully!");
        refreshNavigation(); // Refresh sidebar navigation
      }
    }

    if (result.success) {
      refresh(); // Ensure the table data is refreshed
      resetForm();
    } else {
      showModal(result.error || "Operation failed!", "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedActivity) return;
    
    const result = await deleteItem(`engine-activity/delete/${selectedActivity.activity_code}/`);
    
    if (result.success) {
      showModal("Activity deleted successfully!");
      refreshNavigation(); // Refresh sidebar navigation
      setSelectedActivity(null);
      refresh();
    } else {
      showModal(result.error || "Delete failed!", "error");
    }
  };

  /* ================= FILTER LOGIC ================= */
  const availableSubmodules = (submodules || []).filter(
    (sm) => sm.module_code === formData.module_code
  );

  if (loading) return (
    <AdminLayout>
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-success" />
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
    <div className="container-fluid py-4 px-4">
      {/* MODAL */}
      {modal.visible && (
        <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.4)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content text-center p-4 border-0 shadow">
              <div className="mb-2">
                {modal.type === "success" ? <span style={{fontSize: "2rem"}}>✔️</span> : <span style={{fontSize: "2rem"}}>❌</span>}
              </div>
              <h5 className={modal.type === "success" ? "text-success" : "text-danger"}>
                {modal.type === "success" ? "Success" : "Error"}
              </h5>
              <p className="small text-muted">{modal.message}</p>
              <button className="btn btn-success w-100 rounded-pill" onClick={() => setModal({ ...modal, visible: false })}>OK</button>
            </div>
          </div>
        </div>
      )}
      <ConfirmDeleteModal visible={showConfirm} onConfirm={() => { setShowConfirm(false); handleDelete(); }} onCancel={() => setShowConfirm(false)} />

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4 bg-surface p-3 rounded shadow-sm border-start border-success border-4">
        <div>
          <h4 className="fw-bold mb-0 text-success">Engine Activities</h4>
        </div>
        {!showForm && (
          <div className="d-flex gap-2">
            <button className="btn btn-success btn-sm px-3" onClick={() => setShowForm(true)}>+ Add New</button>
            {selectedActivity && (
              <>
                <button 
                  className="btn btn-warning btn-sm px-3" 
                  onClick={() => { 
                    setFormData({
                      activity_code: selectedActivity.activity_code,
                      activity_name: selectedActivity.activity_name,
                      module_code: selectedActivity.module_code,
                      submodule_code: selectedActivity.submodule_code,
                      url: selectedActivity.url,
                      status: selectedActivity.status,
                    });
                    setIsEdit(true); 
                    setShowForm(true); 
                  }}
                >
                  Edit
                </button>
                <button className="btn btn-danger btn-sm px-3" onClick={() => setShowConfirm(true)}>Delete</button>
              </>
            )}
          </div>
        )}
      </div>

      {/* FORM */}
      {showForm && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h6 className="fw-bold mb-4">{isEdit ? "Edit Activity" : "Add New Activity"}</h6>
            <form className="row g-3" onSubmit={handleSubmit}>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Activity Code</label>
                <input className="form-control text-uppercase" value={formData.activity_code} disabled={isEdit} required onChange={e => setFormData({ ...formData, activity_code: e.target.value.toUpperCase() })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Activity Name</label>
                <input className="form-control" value={formData.activity_name} required onChange={e => setFormData({ ...formData, activity_name: e.target.value })} />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Module</label>
                <select 
                  className="form-select" 
                  value={formData.module_code} 
                  required 
                  onChange={e => setFormData({ ...formData, module_code: e.target.value, submodule_code: "" })}
                >
                  <option value="">Select Module</option>
                  {modules?.map(m => (
                    <option key={m.module_code} value={m.module_code}>{m.module_name}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Submodule</label>
                <select 
                  className="form-select" 
                  value={formData.submodule_code} 
                  onChange={e => setFormData({ ...formData, submodule_code: e.target.value })}
                  disabled={!formData.module_code}
                >
                  <option value="">Select Submodule</option>
                  {availableSubmodules.map(sm => (
                    <option key={sm.submodule_code} value={sm.submodule_code}>{sm.submodule_name}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Navigation URL</label>
                <SearchableUrlDropdown
                  value={formData.url}
                  onChange={(url) => setFormData({ ...formData, url })}
                  placeholder="Select URL"
                  allowCustom={true}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Status</label>
                <select className="form-select" value={formData.status} onChange={e => setFormData({ ...formData, status: Number(e.target.value) })}>
                  <option value={1}>Active</option>
                  <option value={0}>Inactive</option>
                </select>
              </div>

              <div className="col-12 text-end mt-4 border-top pt-3">
                <button className="btn btn-success me-2">{isEdit ? "Update" : "Save"}</button>
                <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TABLE */}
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
                  <th>ACTIVITY CODE</th>
                  <th>ACTIVITY NAME</th>
                  <th>MODULE</th>
                  <th>SUBMODULE</th>
                  <th className="text-center">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((a) => (
                    <tr 
                      key={a.activity_code} 
                      onClick={() => setSelectedActivity(selectedActivity?.activity_code === a.activity_code ? null : a)} 
                      style={{ cursor: 'pointer' }}
                      className={selectedActivity?.activity_code === a.activity_code ? "table-light" : ""}
                    >
                      <td className="ps-4">
                        <input type="checkbox" className="form-check-input" checked={selectedActivity?.activity_code === a.activity_code} readOnly />
                      </td>
                      <td>{a.activity_code}</td>
                      <td>{a.activity_name}</td>
                      <td>{a.module_code}</td>
                      <td>{a.submodule_code}</td>
                      <td className="text-center">
                        <span className={`badge rounded-pill ${a.status === 1 ? "bg-success" : "bg-danger text-white"}`}>
                          {a.status === 1 ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="6" className="text-center py-4 text-muted">No records found</td></tr>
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

export default Activities;