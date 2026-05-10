import React, { useState } from "react";
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import AdminLayout from '../admin/AdminLayout';

const ProviderQualification = () => {
  /* ================= DATA FETCHING ================= */
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("provider_qualification/");

  /* ================= UI STATES ================= */
  const [selectedItem, setSelectedItem] = useState(null);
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
    qualification: "",
  });

  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= HELPERS ================= */
  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedItem(null);
    setFormData({ qualification: "" });
  };

  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    let result;

    if (isEdit) {
      result = await updateItem(`provider_qualification/update/${formData.id}/`, formData);
    } else {
      result = await createItem(`provider_qualification/create/`, formData);
    }

    if (result.success) {
      showModal(`Provider Qualification ${isEdit ? "updated" : "created"} successfully!`);
      resetForm();
      refresh();
    } else {
      showModal(result.error || "Operation failed!", "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;

    const result = await deleteItem(`provider_qualification/delete/${selectedItem.id}/`);
    
    if (result.success) {
      showModal("Provider Qualification deleted successfully!");
      setSelectedItem(null);
      refresh();
    } else {
      showModal(result.error || "Delete failed!", "error");
    }
  };

  const handleEdit = (item) => {
    setFormData({
      id: item.id,
      qualification: item.qualification,
    });
    setIsEdit(true);
    setShowForm(true);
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
        <h4 className="fw-bold mb-0 text-success">Provider Qualification Master</h4>
        {!showForm && (
          <div className="d-flex gap-2">
            <button className="btn btn-success btn-sm px-3" onClick={() => setShowForm(true)}>+ Add New</button>
            {selectedItem && (
              <>
                <button className="btn btn-warning btn-sm text-white px-3" onClick={() => handleEdit(selectedItem)}>Edit</button>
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
            <h6 className="fw-bold text-dark mb-0">{isEdit ? "Edit Provider Qualification" : "Add Provider Qualification"}</h6>
          </div>
          <div className="card-body p-4">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Qualification *</label>
                <input 
                  className="form-control" 
                  value={formData.qualification} 
                  required 
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })} 
                  placeholder="e.g., MBBS, MD, BDS"
                />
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
                  <th>ID</th>
                  <th>Qualification</th>
                  <th>Created On</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((item) => (
                    <tr 
                      key={item.id} 
                      onClick={() => setSelectedItem(selectedItem?.id === item.id ? null : item)}
                      className={selectedItem?.id === item.id ? "table-success-light" : ""}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="ps-4"><input type="checkbox" className="form-check-input" checked={selectedItem?.id === item.id} readOnly /></td>
                      <td className="fw-bold">{item.id}</td>
                      <td>{item.qualification}</td>
                      <td>{item.created_on ? new Date(item.created_on).toLocaleDateString() : '-'}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="4" className="text-center py-5 text-muted">No qualifications found.</td></tr>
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

export default ProviderQualification;
