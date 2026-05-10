import React, { useState, useEffect } from "react";
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import AdminLayout from '../admin/AdminLayout';
import api from "../../utils/domain";

const States = () => {
  /* ================= DATA FETCHING ================= */
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("states/");

  /* ================= UI STATES ================= */
  const [selectedState, setSelectedState] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [countries, setCountries] = useState([]);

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
    state_code: "",
    state_name: "",
    country_code: "",
  });

  useEffect(() => {
    api.get("countries/").then(res => setCountries(res.data)).catch(err => console.error(err));
  }, []);

  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= HELPERS ================= */
  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedState(null);
    setFormData({ state_code: "", state_name: "", country_code: "" });
  };

  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    let result;

    if (isEdit) {
      result = await updateItem(`states/update/${formData.state_code}/`, formData);
    } else {
      result = await createItem(`states/create/`, formData);
    }

    if (result.success) {
      showModal(`State ${isEdit ? "updated" : "created"} successfully!`);
      resetForm();
      refresh();
    } else {
      showModal(result.error || "Operation failed!", "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedState) return;

    const result = await deleteItem(`states/delete/${selectedState.state_code}/`);
    
    if (result.success) {
      showModal("State deleted successfully!");
      setSelectedState(null);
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
          <h4 className="fw-bold mb-0 text-success">State Master</h4>
        </div>
        {!showForm && (
          <div className="d-flex gap-2">
            <button className="btn btn-success btn-sm px-3" onClick={() => setShowForm(true)}>+ Add New</button>
            {selectedState && (
              <>
                <button 
                  className="btn btn-warning btn-sm px-3" 
                  onClick={() => { 
                    setFormData({
                      state_code: selectedState.state_code,
                      state_name: selectedState.state_name,
                      country_code: selectedState.country_code,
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
            <h6 className="fw-bold mb-4">{isEdit ? "Edit State" : "Add New State"}</h6>
            <form className="row g-3" onSubmit={handleSubmit}>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Country</label>
                <select 
                  className="form-select" 
                  value={formData.country_code} 
                  required 
                  onChange={e => setFormData({ ...formData, country_code: e.target.value })}
                >
                  <option value="">Select Country</option>
                  {countries.map(c => <option key={c.country_code} value={c.country_code}>{c.country_name}</option>)}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">State Code</label>
                <input 
                  className="form-control text-uppercase" 
                  value={formData.state_code} 
                  disabled={isEdit} 
                  required 
                  maxLength={20}
                  onChange={e => setFormData({ ...formData, state_code: e.target.value.toUpperCase() })} 
                />
              </div>

              <div className="col-md-12">
                <label className="form-label small fw-bold text-muted">State Name</label>
                <input 
                  className="form-control" 
                  value={formData.state_name} 
                  required 
                  onChange={e => setFormData({ ...formData, state_name: e.target.value })} 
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
                  <th>STATE CODE</th>
                  <th>STATE NAME</th>
                  <th>COUNTRY</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((s) => (
                    <tr 
                      key={s.state_code || s.id} 
                      onClick={() => setSelectedState(selectedState?.state_code === s.state_code ? null : s)} 
                      style={{ cursor: 'pointer' }}
                      className={selectedState?.state_code === s.state_code ? "table-light" : ""}
                    >
                      <td className="ps-4">
                        <input type="checkbox" className="form-check-input" checked={selectedState?.state_code === s.state_code} readOnly />
                      </td>
                      <td>{s.state_code}</td>
                      <td>{s.state_name}</td>
                      <td>{s.country_code}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="4" className="text-center py-4 text-muted">No records found</td></tr>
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

export default States;
