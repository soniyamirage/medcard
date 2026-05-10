import React, { useState } from "react";
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import AdminLayout from '../admin/AdminLayout';

// Common medical/health-related icon classes from Font Awesome/Bootstrap
const ICON_OPTIONS = [
  { value: "", label: "(No Icon)" },
  { value: "fas fa-stethoscope", label: "🩺 Doctor / Stethoscope" },
  { value: "fas fa-pills", label: "💊 Pharmacy / Pills" },
  { value: "fas fa-dna", label: "🧬 Lab / DNA" },
  { value: "fas fa-tooth", label: "🦷 Dentist / Tooth" },
  { value: "fas fa-heartbeat", label: "❤️ Health Coach / Heartbeat" },
  { value: "fas fa-running", label: "🏃 Fitness / Running" },
  { value: "fas fa-brain", label: "🧠 Psychology / Brain" },
  { value: "fas fa-eye", label: "👁️ Eye Care / Eye" },
  { value: "fas fa-ear", label: "👂 ENT / Ear" },
  { value: "fas fa-hand-holding-heart", label: "🤝 Physiotherapy / Hands" },
  { value: "fas fa-hypodermic", label: "💉 Vaccination / Needle" },
  { value: "fas fa-wheelchair", label: "♿ Rehabilitation / Wheelchair" },
  { value: "fas fa-bone", label: "🦴 Orthopedics / Bone" },
  { value: "fas fa-leaf", label: "🌿 Nutrition / Leaf" },
];

const ProviderCategory = () => {
  /* ================= DATA FETCHING ================= */
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("provider_category_master/");

  /* ================= UI STATES ================= */
  const [selectedCat, setSelectedCat] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [showIconDropdown, setShowIconDropdown] = useState(false);

  /* ================= TABLE LOGIC (Generic) ================= */
  const { 
    search, setSearch, 
    currentPage, setCurrentPage, 
    itemsPerPage, setItemsPerPage, 
    paginatedData, 
    effectiveItemsPerPage, 
    filteredData 
  } = useTable(data);

  const [formData, setFormData] = useState({
    provider_cat_code: "",
    provider_cat_name: "",
    icon_class: "",
  });

  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= HELPERS ================= */
  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedCat(null);
    setShowIconDropdown(false);
    setFormData({ provider_cat_code: "", provider_cat_name: "", icon_class: "" });
  };

  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  const getIconLabel = (iconClass) => {
    const icon = ICON_OPTIONS.find(opt => opt.value === iconClass);
    return icon ? icon.label : iconClass || "(No Icon)";
  };

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    let result;

    if (isEdit) {
      result = await updateItem(`provider_category_master/update/${formData.provider_cat_code}/`, formData);
    } else {
      result = await createItem(`provider_category_master/create/`, formData);
    }

    if (result.success) {
      showModal(`Provider Category ${isEdit ? "updated" : "created"} successfully!`);
      resetForm();
      refresh();
    } else {
      showModal(result.error || "Operation failed!", "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedCat) return;

    const result = await deleteItem(`provider_category_master/delete/${selectedCat.provider_cat_code}/`);
    
    if (result.success) {
      showModal("Provider Category deleted successfully!");
      setSelectedCat(null);
      refresh();
    } else {
      showModal(result.error || "Delete failed!", "error");
    }
  };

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
        <h4 className="fw-bold mb-0 text-success">Provider Category Master</h4>
        {!showForm && (
          <div className="d-flex gap-2">
            <button className="btn btn-success btn-sm px-3" onClick={() => setShowForm(true)}>+ Add New</button>
            {selectedCat && (
              <>
                <button className="btn btn-warning btn-sm text-white px-3" onClick={() => { setFormData(selectedCat); setIsEdit(true); setShowForm(true); }}>Edit</button>
                <button className="btn btn-danger btn-sm px-3" onClick={() => setShowConfirm(true)}>Delete</button>
              </>
            )}
          </div>
        )}
      </div>

      {/* FORM */}
      {showForm && (
        <div className="card shadow-sm border-0 mb-4 animate__animated animate__fadeIn">
          <div className="card-header bg-transparent border-0 pt-4 px-4">
            <h6 className="fw-bold text-dark mb-0">{isEdit ? "Edit Provider Category" : "Add Provider Category"}</h6>
          </div>
          <div className="card-body p-4">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Category Code *</label>
                <input 
                  className="form-control text-uppercase" 
                  value={formData.provider_cat_code} 
                  disabled={isEdit} 
                  required 
                  onChange={(e) => setFormData({ ...formData, provider_cat_code: e.target.value.toUpperCase() })} 
                  placeholder="e.g., DOC, PHD"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Category Name *</label>
                <input 
                  className="form-control" 
                  value={formData.provider_cat_name} 
                  required 
                  onChange={(e) => setFormData({ ...formData, provider_cat_name: e.target.value })} 
                  placeholder="e.g., Doctor, Pharmacy"
                />
              </div>
              <div className="col-md-12 position-relative">
                <label className="form-label small fw-bold text-muted">Icon (Optional)</label>
                <div className="input-group">
                  <input 
                    type="text"
                    className="form-control" 
                    value={getIconLabel(formData.icon_class)} 
                    readOnly
                    onClick={() => setShowIconDropdown(!showIconDropdown)}
                    style={{ cursor: 'pointer', backgroundColor: '#f8f9fa' }}
                  />
                  <button 
                    type="button"
                    className="btn btn-outline-secondary" 
                    onClick={() => setShowIconDropdown(!showIconDropdown)}
                  >
                    ▼
                  </button>
                </div>
                {showIconDropdown && (
                  <div className="dropdown-menu d-block w-100 mt-1" style={{ position: 'relative', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                    {ICON_OPTIONS.map(option => (
                      <button
                        key={option.value}
                        type="button"
                        className={`dropdown-item ${formData.icon_class === option.value ? 'active bg-success text-white' : ''}`}
                        onClick={() => {
                          setFormData({ ...formData, icon_class: option.value });
                          setShowIconDropdown(false);
                        }}
                        style={{ padding: '8px 12px', textAlign: 'left' }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="col-12 text-end border-top pt-3 mt-4">
                <button type="submit" className="btn btn-success me-2">{isEdit ? "Update" : "Save"}</button>
                <button type="button" className="btn btn-secondary px-4" onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TABLE */}
      {!showForm && (
        <div className="card border-0 shadow-sm">
          <TableToolbar itemsPerPage={itemsPerPage} setItemsPerPage={setItemsPerPage} search={search} setSearch={setSearch} setCurrentPage={setCurrentPage} />
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light text-muted small fw-bold text-uppercase">
                <tr>
                  <th width="50" className="ps-4"></th>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Icon</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((pkg) => (
                    <tr 
                      key={pkg.provider_cat_code} 
                      onClick={() => setSelectedCat(selectedCat?.provider_cat_code === pkg.provider_cat_code ? null : pkg)}
                      className={selectedCat?.provider_cat_code === pkg.provider_cat_code ? "table-success-light" : ""}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="ps-4"><input type="checkbox" className="form-check-input" checked={selectedCat?.provider_cat_code === pkg.provider_cat_code} readOnly /></td>
                      <td className="fw-bold">{pkg.provider_cat_code}</td>
                      <td>{pkg.provider_cat_name}</td>
                      <td>{pkg.icon_class ? <><i className={pkg.icon_class}></i> {pkg.icon_class}</> : <span className="text-muted">(No Icon)</span>}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="4" className="text-center py-5 text-muted">No categories found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <BootstrapPagination totalEntries={filteredData.length} itemsPerPage={effectiveItemsPerPage} currentPage={currentPage} setCurrentPage={setCurrentPage} />
        </div>
      )}
    </div>
    </AdminLayout>
  );
};

export default ProviderCategory;
