import React, { useState } from "react";
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import AdminLayout from '../admin/AdminLayout';

const Countries = () => {
  /* ================= DATA FETCHING ================= */
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("countries/");

  /* ================= UI STATES ================= */
  const [selectedCountry, setSelectedCountry] = useState(null);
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
    country_code: "",
    country_name: "",
  });

  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= HELPERS ================= */
  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedCountry(null);
    setFormData({ country_code: "", country_name: "" });
  };

  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    let result;

    if (isEdit) {
      result = await updateItem(`countries/update/${formData.country_code}/`, formData);
    } else {
      result = await createItem(`countries/create/`, formData);
    }

    if (result.success) {
      showModal(`Country ${isEdit ? "updated" : "created"} successfully!`);
      resetForm();
      refresh();
    } else {
      showModal(result.error || "Operation failed!", "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedCountry) return;

    const result = await deleteItem(`countries/delete/${selectedCountry.country_code}/`);
    
    if (result.success) {
      showModal("Country deleted successfully!");
      setSelectedCountry(null);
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
        <div>
          <h4 className="fw-bold mb-0 text-success">Country Master</h4>
        </div>
        {!showForm && (
          <div className="d-flex gap-2">
            <button className="btn btn-success btn-sm px-3" onClick={() => setShowForm(true)}>+ Add New</button>
            {selectedCountry && (
              <>
                <button 
                  className="btn btn-warning btn-sm px-3" 
                  onClick={() => { 
                    setFormData({
                      country_code: selectedCountry.country_code,
                      country_name: selectedCountry.country_name,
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
            <h6 className="fw-bold mb-4">{isEdit ? "Edit Country" : "Add New Country"}</h6>
            <form className="row g-3" onSubmit={handleSubmit}>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Country Code</label>
                <input 
                  className="form-control text-uppercase" 
                  value={formData.country_code} 
                  disabled={isEdit} 
                  required 
                  maxLength={5}
                  onChange={e => setFormData({ ...formData, country_code: e.target.value.toUpperCase() })} 
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Country Name</label>
                <input 
                  className="form-control" 
                  value={formData.country_name} 
                  required 
                  onChange={e => setFormData({ ...formData, country_name: e.target.value })} 
                />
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
          {/* Reusable Toolbar: Handles search and items per page logic */}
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
                  <th>COUNTRY CODE</th>
                  <th>COUNTRY NAME</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((c) => (
                    <tr 
                      key={c.country_code} 
                      onClick={() => setSelectedCountry(selectedCountry?.country_code === c.country_code ? null : c)} 
                      style={{ cursor: 'pointer' }}
                      className={selectedCountry?.country_code === c.country_code ? "table-light" : ""}
                    >
                      <td className="ps-4">
                        <input type="checkbox" className="form-check-input" checked={selectedCountry?.country_code === c.country_code} readOnly />
                      </td>
                      <td>{c.country_code}</td>
                      <td>{c.country_name}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="3" className="text-center py-4 text-muted">No records found</td></tr>
                )}
              </tbody>
            </table>
          </div>
          
          {/* Reusable Pagination */}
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

export default Countries;