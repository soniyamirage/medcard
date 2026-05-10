import React, { useState } from "react";
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import AdminLayout from '../admin/AdminLayout';

const ProviderType = () => {
  /* ================= DATA FETCHING ================= */
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("provider_type/");

  /* ================= UI STATES ================= */
  const [selectedType, setSelectedType] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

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
    provider_type_code: "",
    provider_type_name: "",
    description: "",
  });

  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= HELPERS ================= */
  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedType(null);
    setFormData({ provider_type_code: "", provider_type_name: "", description: "" });
  };

  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    let result;

    if (isEdit) {
      result = await updateItem(`provider_type/update/${formData.provider_type_code}/`, formData);
    } else {
      result = await createItem(`provider_type/create/`, formData);
    }

    if (result.success) {
      showModal(`Provider Type ${isEdit ? "updated" : "created"} successfully!`);
      resetForm();
      refresh();
    } else {
      showModal(result.error || "Operation failed!", "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedType) return;

    const result = await deleteItem(`provider_type/delete/${selectedType.provider_type_code}/`);
    
    if (result.success) {
      showModal("Provider Type deleted successfully!");
      setSelectedType(null);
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
        <h4 className="fw-bold mb-0 text-success">Provider Type Master</h4>
        {!showForm && (
          <div className="d-flex gap-2">
            <button className="btn btn-success btn-sm px-3" onClick={() => setShowForm(true)}>+ Add New</button>
            {selectedType && (
              <>
                <button className="btn btn-warning btn-sm text-white px-3" onClick={() => { setFormData(selectedType); setIsEdit(true); setShowForm(true); }}>Edit</button>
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
            <h6 className="fw-bold text-dark mb-0">{isEdit ? "Edit Provider Type" : "Add Provider Type"}</h6>
          </div>
          <div className="card-body p-4">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Type Code</label>
                <input className="form-control text-uppercase" value={formData.provider_type_code} disabled={isEdit} required onChange={(e) => setFormData({ ...formData, provider_type_code: e.target.value.toUpperCase() })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Type Name</label>
                <input className="form-control" value={formData.provider_type_name} required onChange={(e) => setFormData({ ...formData, provider_type_name: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-bold text-muted">Description</label>
                <textarea className="form-control" rows="2" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}></textarea>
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
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((pkg) => (
                    <tr 
                      key={pkg.provider_type_code} 
                      onClick={() => setSelectedType(selectedType?.provider_type_code === pkg.provider_type_code ? null : pkg)}
                      className={selectedType?.provider_type_code === pkg.provider_type_code ? "table-success-light" : ""}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="ps-4"><input type="checkbox" className="form-check-input" checked={selectedType?.provider_type_code === pkg.provider_type_code} readOnly /></td>
                      <td className="fw-bold">{pkg.provider_type_code}</td>
                      <td>{pkg.provider_type_name}</td>
                      <td className="text-muted small">{pkg.description}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="4" className="text-center py-5 text-muted">No provider types found.</td></tr>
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

export default ProviderType;
