import React, { useState, useEffect } from "react";
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import AdminLayout from '../admin/AdminLayout';
import api from "../../utils/domain";

const Cities = () => {
  /* ================= DATA FETCHING ================= */
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("cities/");

  /* ================= UI STATES ================= */
  const [selectedCity, setSelectedCity] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  /* ================= LIST DATA (for Dropdowns) ================= */
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);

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
    city_code: "",
    city_name: "",
    country_code: "",
    state_code: "",
    district_code: "",
  });

  /* ================= DEPENDENT DATA FETCHING ================= */
  // 1. All Countries on mount
  useEffect(() => {
    api.get("countries/")
       .then(res => setCountries(res.data))
       .catch(err => console.error("Error fetching countries:", err));
  }, []);

  // 2. States filtered by Country
  useEffect(() => {
    if (formData.country_code) {
      api.get(`states/?country_code=${formData.country_code}`)
         .then(res => setStates(res.data))
         .catch(err => console.error("Error fetching states:", err));
    } else {
      setStates([]);
    }
  }, [formData.country_code]);

  // 3. Districts filtered by State
  useEffect(() => {
    if (formData.state_code) {
      api.get(`districts/?state_code=${formData.state_code}`)
         .then(res => setDistricts(res.data))
         .catch(err => console.error("Error fetching districts:", err));
    } else {
      setDistricts([]);
    }
  }, [formData.state_code]);

  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= HELPERS ================= */
  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedCity(null);
    setFormData({ 
      city_code: "", 
      city_name: "",
      country_code: "",
      state_code: "",
      district_code: "",
    });
  };

  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    let result;

    if (isEdit) {
      result = await updateItem(`cities/update/${formData.city_code}/`, formData);
    } else {
      result = await createItem(`cities/create/`, formData);
    }

    if (result.success) {
      showModal(`City ${isEdit ? "updated" : "created"} successfully!`);
      resetForm();
      refresh();
    } else {
      showModal(result.error || "Operation failed!", "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedCity) return;

    const result = await deleteItem(`cities/delete/${selectedCity.city_code}/`);
    
    if (result.success) {
      showModal("City deleted successfully!");
      setSelectedCity(null);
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
          <h4 className="fw-bold mb-0 text-success">City Master</h4>
        </div>
        {!showForm && (
          <div className="d-flex gap-2">
            <button className="btn btn-success btn-sm px-3" onClick={() => setShowForm(true)}>+ Add New</button>
            {selectedCity && (
              <>
                <button 
                  className="btn btn-warning btn-sm px-3" 
                  onClick={() => { 
                    setFormData({
                      city_code: selectedCity.city_code,
                      city_name: selectedCity.city_name,
                      country_code: selectedCity.country_code,
                      state_code: selectedCity.state_code,
                      district_code: selectedCity.district_code,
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
            <h6 className="fw-bold mb-4">{isEdit ? "Edit City" : "Add New City"}</h6>
            <form className="row g-3" onSubmit={handleSubmit}>
              <div className="col-md-4">
                <label className="form-label small fw-bold text-muted">Country</label>
                <select 
                  className="form-select" 
                  value={formData.country_code} 
                  required 
                  onChange={e => setFormData({ ...formData, country_code: e.target.value, state_code: "", district_code: "" })}
                >
                  <option value="">Select Country</option>
                  {countries.map(c => <option key={c.country_code} value={c.country_code}>{c.country_name}</option>)}
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-bold text-muted">State</label>
                <select 
                  className="form-select" 
                  value={formData.state_code} 
                  required 
                  onChange={e => setFormData({ ...formData, state_code: e.target.value, district_code: "" })}
                >
                  <option value="">Select State</option>
                  {states.map(s => <option key={s.state_code} value={s.state_code}>{s.state_name}</option>)}
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-bold text-muted">District</label>
                <select 
                  className="form-select" 
                  value={formData.district_code} 
                  onChange={e => setFormData({ ...formData, district_code: e.target.value })}
                >
                  <option value="">Select District</option>
                  {districts.map(d => <option key={d.district_code} value={d.district_code}>{d.district_name}</option>)}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">City Code</label>
                <input 
                  className="form-control text-uppercase" 
                  value={formData.city_code} 
                  disabled={isEdit} 
                  required 
                  maxLength={20}
                  onChange={e => setFormData({ ...formData, city_code: e.target.value.toUpperCase() })} 
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-bold text-muted">City Name</label>
                <input 
                  className="form-control" 
                  value={formData.city_name} 
                  required 
                  onChange={e => setFormData({ ...formData, city_name: e.target.value })} 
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
                  <th>CITY CODE</th>
                  <th>CITY NAME</th>
                  <th>DISTRICT</th>
                  <th>STATE</th>
                  <th>COUNTRY</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                  paginatedData.map((c) => (
                    <tr 
                      key={c.city_code || c.id} 
                      onClick={() => setSelectedCity(selectedCity?.city_code === c.city_code ? null : c)} 
                      style={{ cursor: 'pointer' }}
                      className={selectedCity?.city_code === c.city_code ? "table-light" : ""}
                    >
                      <td className="ps-4">
                        <input type="checkbox" className="form-check-input" checked={selectedCity?.city_code === c.city_code} readOnly />
                      </td>
                      <td>{c.city_code}</td>
                      <td>{c.city_name}</td>
                      <td>{c.district_code}</td>
                      <td>{c.state_code}</td>
                      <td>{c.country_code}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="6" className="text-center py-4 text-muted">No records found</td></tr>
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

export default Cities;
