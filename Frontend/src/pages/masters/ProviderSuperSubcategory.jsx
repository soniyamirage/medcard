import React, { useState, useEffect } from "react";
import api from "../../utils/domain";
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import AdminLayout from '../admin/AdminLayout';

const ProviderSuperSubcategory = () => {
  /* ================= DATA FETCHING ================= */
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("provider_super_subcategory/");

  /* ================= DROPDOWN DATA ================= */
  const [providerTypes, setProviderTypes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  // Lookup maps for displaying names instead of codes in the table
  const [typeLookup, setTypeLookup] = useState({});
  const [catLookup, setCatLookup] = useState({});
  const [subcatLookup, setSubcatLookup] = useState({});

  // Fetch all provider types and categories on mount
  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const [typeRes, catRes, subcatRes] = await Promise.all([
          api.get("provider_type/"),
          api.get("provider_category_master/"),
          api.get("provider_subcategory/")
        ]);
        const types = typeRes.data.results || typeRes.data || [];
        const cats = catRes.data.results || catRes.data || [];
        const subcats = subcatRes.data.results || subcatRes.data || [];

        setProviderTypes(types);
        setCategories(cats);
        setSubcategories(subcats);

        // Build lookup maps
        const tMap = {};
        types.forEach(t => { tMap[t.provider_type_code] = t.provider_type_name; });
        setTypeLookup(tMap);

        const cMap = {};
        cats.forEach(c => { cMap[c.provider_cat_code] = c.provider_cat_name; });
        setCatLookup(cMap);

        const sMap = {};
        subcats.forEach(s => { sMap[s.provider_subcat_code] = s.provider_subcat_name; });
        setSubcatLookup(sMap);
      } catch (err) {
        console.error("Failed to fetch dropdown data:", err);
      }
    };
    fetchDropdowns();
  }, []);

  /* ================= DEPENDENT DROPDOWN STATE ================= */
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [filteredSubcategories, setFilteredSubcategories] = useState([]);

  /* ================= UI STATES ================= */
  const [selectedItem, setSelectedItem] = useState(null);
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
    provider_type: "",
    provider_cat_code: "",
    provider_subcat_code: "",
    provider_super_subcat_code: "",
    provider_super_subcat_name: "",
  });

  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= DEPENDENT DROPDOWN HANDLERS ================= */
  const handleTypeChange = (typeCode) => {
    setFormData(prev => ({
      ...prev,
      provider_type: typeCode,
      provider_cat_code: "",
      provider_subcat_code: "",
    }));

    if (typeCode) {
      // Get distinct categories that exist in subcategories for this type
      const catCodesForType = [...new Set(
        subcategories
          .filter(s => s.provider_type === typeCode)
          .map(s => s.provider_cat_code)
      )];
      setFilteredCategories(categories.filter(c => catCodesForType.includes(c.provider_cat_code)));
    } else {
      setFilteredCategories([]);
    }
    setFilteredSubcategories([]);
  };

  const handleCategoryChange = (catCode) => {
    setFormData(prev => ({
      ...prev,
      provider_cat_code: catCode,
      provider_subcat_code: "",
    }));

    if (catCode && formData.provider_type) {
      // Filter subcategories by type AND category
      setFilteredSubcategories(
        subcategories.filter(
          s => s.provider_type === formData.provider_type && s.provider_cat_code === catCode
        )
      );
    } else {
      setFilteredSubcategories([]);
    }
  };

  const handleSubcategoryChange = (subcatCode) => {
    setFormData(prev => ({ ...prev, provider_subcat_code: subcatCode }));
  };

  /* ================= EDIT HANDLER - pre-populate dependent dropdowns ================= */
  const handleEdit = (item) => {
    setFormData(item);
    setIsEdit(true);
    setShowForm(true);

    // Rebuild dependent dropdowns for edit mode
    if (item.provider_type) {
      const catCodesForType = [...new Set(
        subcategories
          .filter(s => s.provider_type === item.provider_type)
          .map(s => s.provider_cat_code)
      )];
      setFilteredCategories(categories.filter(c => catCodesForType.includes(c.provider_cat_code)));
    }
    if (item.provider_type && item.provider_cat_code) {
      setFilteredSubcategories(
        subcategories.filter(
          s => s.provider_type === item.provider_type && s.provider_cat_code === item.provider_cat_code
        )
      );
    }
  };

  /* ================= HELPERS ================= */
  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedItem(null);
    setFormData({ provider_type: "", provider_cat_code: "", provider_subcat_code: "", provider_super_subcat_code: "", provider_super_subcat_name: "" });
    setFilteredCategories([]);
    setFilteredSubcategories([]);
  };

  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    let result;

    if (isEdit) {
      result = await updateItem(`provider_super_subcategory/update/${formData.provider_super_subcat_code}/`, formData);
    } else {
      result = await createItem(`provider_super_subcategory/create/`, formData);
    }

    if (result.success) {
      showModal(`Provider Super Subcategory ${isEdit ? "updated" : "created"} successfully!`);
      resetForm();
      refresh();
    } else {
      showModal(result.error || "Operation failed!", "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedItem) return;

    const result = await deleteItem(`provider_super_subcategory/delete/${selectedItem.provider_super_subcat_code}/`);

    if (result.success) {
      showModal("Provider Super Subcategory deleted successfully!");
      setSelectedItem(null);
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
                  {modal.type === "success" ? <span style={{ fontSize: "2rem" }}>✔️</span> : <span style={{ fontSize: "2rem" }}>❌</span>}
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
          <h4 className="fw-bold mb-0 text-success">Provider Super Subcategory Master</h4>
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
              <h6 className="fw-bold text-dark mb-0">{isEdit ? "Edit Super Subcategory" : "Add Super Subcategory"}</h6>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit} className="row g-3">
                {/* Row 1: Code & Name */}
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">Super Subcategory Code</label>
                  <input
                    className="form-control text-uppercase"
                    value={formData.provider_super_subcat_code}
                    disabled={isEdit}
                    required
                    onChange={(e) => setFormData({ ...formData, provider_super_subcat_code: e.target.value.toUpperCase() })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">Super Subcategory Name</label>
                  <input
                    className="form-control"
                    value={formData.provider_super_subcat_name}
                    required
                    onChange={(e) => setFormData({ ...formData, provider_super_subcat_name: e.target.value })}
                  />
                </div>

                {/* Row 2: Provider Type → Category (dependent) */}
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">Provider Type</label>
                  <select
                    className="form-select"
                    value={formData.provider_type}
                    required
                    onChange={(e) => handleTypeChange(e.target.value)}
                  >
                    <option value="">Select Provider Type</option>
                    {providerTypes.map(t => (
                      <option key={t.provider_type_code} value={t.provider_type_code}>
                        {t.provider_type_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">Category</label>
                  <select
                    className="form-select"
                    value={formData.provider_cat_code}
                    required
                    disabled={!formData.provider_type}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                  >
                    <option value="">{formData.provider_type ? "Select Category" : "Select Provider Type first"}</option>
                    {filteredCategories.map(c => (
                      <option key={c.provider_cat_code} value={c.provider_cat_code}>
                        {c.provider_cat_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Row 3: Subcategory (dependent on type + category) */}
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">Subcategory</label>
                  <select
                    className="form-select"
                    value={formData.provider_subcat_code}
                    required
                    disabled={!formData.provider_cat_code}
                    onChange={(e) => handleSubcategoryChange(e.target.value)}
                  >
                    <option value="">{formData.provider_cat_code ? "Select Subcategory" : "Select Category first"}</option>
                    {filteredSubcategories.map(s => (
                      <option key={s.provider_subcat_code} value={s.provider_subcat_code}>
                        {s.provider_subcat_name}
                      </option>
                    ))}
                  </select>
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
                    <th>Provider Type</th>
                    <th>Category</th>
                    <th>Subcategory</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.length > 0 ? (
                    paginatedData.map((pkg) => (
                      <tr
                        key={pkg.provider_super_subcat_code}
                        onClick={() => setSelectedItem(selectedItem?.provider_super_subcat_code === pkg.provider_super_subcat_code ? null : pkg)}
                        className={selectedItem?.provider_super_subcat_code === pkg.provider_super_subcat_code ? "table-success-light" : ""}
                        style={{ cursor: 'pointer' }}
                      >
                        <td className="ps-4"><input type="checkbox" className="form-check-input" checked={selectedItem?.provider_super_subcat_code === pkg.provider_super_subcat_code} readOnly /></td>
                        <td className="fw-bold">{pkg.provider_super_subcat_code}</td>
                        <td>{pkg.provider_super_subcat_name}</td>
                        <td><span className="badge bg-info bg-opacity-10 text-info">{typeLookup[pkg.provider_type] || pkg.provider_type}</span></td>
                        <td><span className="badge bg-primary bg-opacity-10 text-primary">{catLookup[pkg.provider_cat_code] || pkg.provider_cat_code}</span></td>
                        <td><span className="badge bg-secondary bg-opacity-10 text-secondary">{subcatLookup[pkg.provider_subcat_code] || pkg.provider_subcat_code}</span></td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="6" className="text-center py-5 text-muted">No super subcategories found.</td></tr>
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

export default ProviderSuperSubcategory;
