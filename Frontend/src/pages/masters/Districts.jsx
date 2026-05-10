import React, { useState, useEffect } from "react";
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import AdminLayout from '../admin/AdminLayout';
import api from "../../utils/domain";

const Districts = () => {
  /* ================= DATA FETCHING ================= */
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("districts/");

  /* ================= UI STATES ================= */
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);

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
    district_code: "",
    district_name: "",
    state_code: "",
    country_code: "",
  });

  useEffect(() => {
    api.get("countries/").then(res => setCountries(res.data)).catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (formData.country_code) {
      api.get(`states/?country_code=${formData.country_code}`)
         .then(res => setStates(res.data))
         .catch(err => console.error(err));
    } else {
      setStates([]);
    }
  }, [formData.country_code]);

  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= HELPERS ================= */
  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedDistrict(null);
    setFormData({ district_code: "", district_name: "", state_code: "", country_code: "" });
  };

  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    let result;

    if (isEdit) {
      result = await updateItem(`districts/update/${formData.district_code}/`, formData);
    } else {
      result = await createItem(`districts/create/`, formData);
    }

    if (result.success) {
      showModal(`District ${isEdit ? "updated" : "created"} successfully!`);
      resetForm();
      refresh();
    } else {
      showModal(result.error || "Operation failed!", "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedDistrict) return;

    const result = await deleteItem(`districts/delete/${selectedDistrict.district_code}/`);
    
    if (result.success) {
      showModal("District deleted successfully!");
      setSelectedDistrict(null);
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
          <h4 className="fw-bold mb-0 text-success">District Master</h4>
        </div>
        {!showForm && (
          <div className="d-flex gap-2">
            <button className="btn btn-success btn-sm px-3" onClick={() => setShowForm(true)}>+ Add New</button>
            {selectedDistrict && (
              <>
                <button 
                  className="btn btn-warning btn-sm px-3" 
                  onClick={() => { 
                    setFormData({
                      district_code: selectedDistrict.district_code,
                      district_name: selectedDistrict.district_name,
                      state_code: selectedDistrict.state_code,
                      country_code: selectedDistrict.country_code,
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
            <h6 className="fw-bold mb-4">{isEdit ? "Edit District" : "Add New District"}</h6>
            <form className="row g-3" onSubmit={handleSubmit}>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">Country</label>
                <select 
                  className="form-select" 
                  value={formData.country_code} 
                  required 
                  onChange={e => setFormData({ ...formData, country_code: e.target.value, state_code: "" })}
                >
                  <option value="">Select Country</option>
                  {countries.map(c => <option key={c.country_code} value={c.country_code}>{c.country_name}</option>)}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">State</label>
                <select 
                  className="form-select" 
                  value={formData.state_code} 
                  onChange={e => setFormData({ ...formData, state_code: e.target.value })}
                >
                  <option value="">Select State (Optional)</option>
                  {states.map(s => <option key={s.state_code} value={s.state_code}>{s.state_name}</option>)}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">District Code</label>
                <input 
                  className="form-control text-uppercase" 
                  value={formData.district_code} 
                  disabled={isEdit} 
                  required 
                  maxLength={20}
                  onChange={e => setFormData({ ...formData, district_code: e.target.value.toUpperCase() })} 
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">District Name</label>
                <input 
                  className="form-control" 
                  value={formData.district_name} 
                  required 
                  onChange={e => setFormData({ ...formData, district_name: e.target.value })} 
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
                  <th>DISTRICT CODE</th>
                  <th>DISTRICT NAME</th>
                  <th>STATE</th>
                  <th>COUNTRY</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((d) => (
                    <tr 
                      key={d.district_code || d.id} 
                      onClick={() => setSelectedDistrict(selectedDistrict?.district_code === d.district_code ? null : d)} 
                      style={{ cursor: 'pointer' }}
                      className={selectedDistrict?.district_code === d.district_code ? "table-light" : ""}
                    >
                      <td className="ps-4">
                        <input type="checkbox" className="form-check-input" checked={selectedDistrict?.district_code === d.district_code} readOnly />
                      </td>
                      <td>{d.district_code}</td>
                      <td>{d.district_name}</td>
                      <td>{d.state_code}</td>
                      <td>{d.country_code}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="5" className="text-center py-4 text-muted">No records found</td></tr>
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

export default Districts;
