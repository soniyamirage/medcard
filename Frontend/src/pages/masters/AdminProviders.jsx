import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/domain"; 
import { useCrud, useTable, TableToolbar, BootstrapPagination, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import { Button, Table, Form, Card, Row, Col, Badge, Spinner } from 'react-bootstrap';
import { DataService } from "../../utils/domain";
import AdminLayout from '../admin/AdminLayout';

const AdminProviders = () => {
  /* ================= DATA & CRUD ================= */
  const navigate = useNavigate();
  const { data, loading, updateItem, deleteItem } = useCrud("providers/");

  /* ================= TABLE LOGIC (Search & Pagination) ================= */
  const {
    search, setSearch,
    currentPage, setCurrentPage,
    itemsPerPage, setItemsPerPage,
    filteredData,
    paginatedData
  } = useTable(data, 10);

  /* ================= UI STATES ================= */
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const initialFormState = {
    provider_code: "",
    provider_type_code: "",
    provider_cat_code: "",
    provider_subcat_code: "",
    provider_super_subcat_code: "",
    provider_firstname: "",
    provider_middlename: "",
    provider_lastname: "",
    facility_name: "",
    qualifications: "",
    registration_license_no: "",
    registration_authority: "",
    years_of_experience: "",
    email: "",
    mobile_no: "",
    address1: "",
    address2: "",
    landmark: "",
    country_code: "",
    state_code: "",
    district_code: "",
    city_code: "",
    latitude: "",
    longitude: "",
    other_district_name: "",
    other_city_name: "",
    gender: "",
    card_status: 1,
  };

  const [formData, setFormData] = useState(initialFormState);
  const [dropdowns, setDropdowns] = useState({
    countries: [], states: [], districts: [], cities: [],
    providerTypes: [], categories: [], subCategories: [], specialities: []
  });
  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= FETCH INITIAL MASTERS ================= */
  useEffect(() => {
    const fetchInitialMasters = async () => {
      try {
        const [cRes, tRes, catRes] = await Promise.all([
          DataService.getAll("countries"),
          api.get(`provider_type/`),
          api.get(`provider_category_master/`)
        ]);
        setDropdowns(prev => ({
          ...prev,
          countries: cRes.data.results || cRes.data,
          providerTypes: tRes.data.results || tRes.data,
          categories: catRes.data.results || catRes.data
        }));
      } catch (err) { console.error("Master Data Error", err); }
    };
    fetchInitialMasters();
  }, []);

  /* ================= LOCATION CASCADING ================= */
  useEffect(() => { if (formData.country_code) fetchStates(formData.country_code); }, [formData.country_code]);
  useEffect(() => { if (formData.state_code) fetchDistricts(formData.state_code); }, [formData.state_code]);
  useEffect(() => { if (formData.district_code && formData.district_code !== "OTHER") fetchCities(formData.district_code); }, [formData.district_code]);

  const fetchStates = async (code) => {
    const res = await DataService.getAll("states", { country_code: code });
    setDropdowns(prev => ({ ...prev, states: res.data.results || res.data }));
  };
  const fetchDistricts = async (code) => {
    const res = await DataService.getAll("districts", { state_code: code });
    const list = res.data.results || res.data;
    setDropdowns(prev => ({ ...prev, districts: list }));
    return list;
  };
  const fetchCities = async (code) => {
    const res = await DataService.getAll("cities", { district_code: code });
    const list = res.data.results || res.data;
    setDropdowns(prev => ({ ...prev, cities: list }));
    return list;
  };

  /* ================= EDIT HANDLER ================= */
  const handleEditClick = async (provider) => {
    setIsEdit(true);
    try {
      const [subRes, specRes, distData, cityData] = await Promise.all([
        api.get(`provider_subcategory/?provider_cat_code=${provider.provider_cat_code}`),
        api.get(`provider_super_subcategory/?provider_subcat_code=${provider.provider_subcat_code}`),
        fetchDistricts(provider.state_code),
        provider.district_code && provider.district_code !== "OTHER" ? fetchCities(provider.district_code) : Promise.resolve([])
      ]);

      setDropdowns(prev => ({
        ...prev,
        subCategories: subRes.data.results || subRes.data,
        specialities: specRes.data.results || specRes.data
      }));

      const isCustomDistrict = !distData.find(d => d.district_code === provider.district_code);
      const isCustomCity = !cityData.find(c => c.city_code === provider.city_code);

      setFormData({
        ...initialFormState,
        ...provider,
        gender: provider.gender !== null && provider.gender !== undefined ? String(provider.gender) : "",
        district_code: isCustomDistrict ? "OTHER" : provider.district_code,
        other_district_name: isCustomDistrict ? provider.district_code : "",
        city_code: isCustomCity ? "OTHER" : provider.city_code,
        other_city_name: isCustomCity ? provider.city_code : "",
        card_status: parseInt(provider.card_status) || 0
      });
    } catch (err) {
      console.error("Error loading edit masters", err);
    }
    setShowForm(true);
  };

  /* ================= HANDLERS ================= */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;
    if (name === "card_status" || name === "years_of_experience") {
        processedValue = parseInt(value) || 0;
    }

    setFormData(prev => ({ 
      ...prev, 
      [name]: processedValue,
      ...(name === "country_code" ? { state_code: "", district_code: "", city_code: "" } : {}),
      ...(name === "state_code" ? { district_code: "", city_code: "" } : {}),
      ...(name === "district_code" && value !== "OTHER" ? { city_code: "", other_district_name: "" } : {}),
      ...(name === "city_code" && value !== "OTHER" ? { other_city_name: "" } : {})
    }));
  };

  const handleCategoryChange = async (e) => {
    const code = e.target.value;
    setFormData(prev => ({ ...prev, provider_cat_code: code, provider_subcat_code: "", provider_super_subcat_code: "" }));
    try {
      const res = await api.get(`provider_subcategory/?provider_cat_code=${code}`);
      setDropdowns(prev => ({ ...prev, subCategories: res.data.results || res.data, specialities: [] }));
    } catch (err) { console.error(err); }
  };

  const handleSubCategoryChange = async (e) => {
    const code = e.target.value;
    setFormData(prev => ({ ...prev, provider_subcat_code: code, provider_super_subcat_code: "" }));
    try {
      const res = await api.get(`provider_super_subcategory/?provider_subcat_code=${code}`);
      setDropdowns(prev => ({ ...prev, specialities: res.data.results || res.data }));
    } catch (err) { console.error(err); }
  };

  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  const handleAddProvider = () => {
    navigate("/provider/register?source=admin&returnTo=%2Fadmin%2Fproviders");
  };

  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedProvider(null);
    setFormData(initialFormState);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isEdit || !formData.provider_code) {
      resetForm();
      return;
    }

    let finalPayload = { 
      ...formData,
      gender: formData.gender !== "" ? parseInt(formData.gender) : null
    };
    if (formData.district_code === "OTHER") finalPayload.district_code = formData.other_district_name;
    if (formData.city_code === "OTHER") finalPayload.city_code = formData.other_city_name;
    const { other_district_name, other_city_name, ...apiData } = finalPayload;

    const result = await updateItem(`providers/update/${formData.provider_code}/`, apiData);

    if (result.success) {
      showModal("Provider updated successfully!");
      resetForm();
    } else {
      showModal(result.error, "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedProvider) return;
    const result = await deleteItem(`providers/delete/${selectedProvider.provider_code}/`);
    if (result.success) {
      showModal("Provider deleted successfully!");
      setSelectedProvider(null);
    } else {
      showModal(result.error, "error");
    }
  };

  const getCurrentLocation = () => {
      setLocationLoading(true);
      navigator.geolocation.getCurrentPosition((pos) => {
        setFormData(prev => ({ 
          ...prev, 
          latitude: parseFloat(pos.coords.latitude.toFixed(8)), 
          longitude: parseFloat(pos.coords.longitude.toFixed(8)) 
        }));
        setLocationLoading(false);
      }, () => {
          setLocationLoading(false);
          alert("Could not detect location.");
      });
    };

  if (loading && !data.length) return (
    <AdminLayout>
      <div className="text-center py-5"><Spinner animation="border" variant="success" /></div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
    <div className="container-fluid py-4 px-4 content-area">
      {modal.visible && (
        <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.5)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow p-4 text-center">
              <h5 className={modal.type === "success" ? "text-success fw-bold" : "text-danger fw-bold"}>
                {modal.type === "success" ? "Success" : "Error"}
              </h5>
              <p className="small text-muted">{modal.message}</p>
              <button className="btn btn-success w-100 rounded-pill" onClick={() => setModal({ ...modal, visible: false })}>OK</button>
            </div>
          </div>
        </div>
      )}
      <ConfirmDeleteModal visible={showConfirm} onConfirm={() => { setShowConfirm(false); handleDelete(); }} onCancel={() => setShowConfirm(false)} />

      {/* Header Bar - Uses bg-surface and header-container-navy for theme compatibility */}
      <div className="d-flex justify-content-between align-items-center mb-4 bg-surface header-container-navy p-3 rounded shadow-sm">
        <h4 className="fw-bold mb-0 text-success">Provider Master</h4>
        <div className="d-flex gap-2">
            {!showForm ? (
                <>
              <Button variant="success" size="sm" onClick={handleAddProvider}>+ Add Provider</Button>
                    {selectedProvider && (
                        <>
                            <Button variant="warning" size="sm" onClick={() => handleEditClick(selectedProvider)}>Edit</Button>
                            <Button variant="danger" size="sm" onClick={() => setShowConfirm(true)}>Delete</Button>
                        </>
                    )}
                </>
            ) : <Button variant="secondary" size="sm" onClick={resetForm}>Back to List</Button>}
        </div>
      </div>

      {showForm ? (
        <Card className="shadow-sm border-0 mb-4 bg-surface">
          <Card.Body className="p-4">
            <Form onSubmit={handleSubmit}>
              <h6 className="fw-bold text-success mb-3 text-uppercase small">Professional Information</h6>
              <Row className="g-3 mb-4">
                <Col md={6}><Form.Label className="small fw-bold text-muted">Facility Name</Form.Label><Form.Control size="sm" name="facility_name" value={formData.facility_name} required onChange={handleInputChange} /></Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Provider Type</Form.Label>
                  <Form.Select size="sm" name="provider_type_code" value={formData.provider_type_code} required onChange={handleInputChange}>
                    <option value="">Select Type</option>
                    {dropdowns.providerTypes.map(t => <option key={t.provider_type_code} value={t.provider_type_code}>{t.provider_type_name}</option>)}
                  </Form.Select>
                </Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Category</Form.Label>
                  <Form.Select size="sm" name="provider_cat_code" value={formData.provider_cat_code} required onChange={handleCategoryChange}>
                    <option value="">Select Category</option>
                    {dropdowns.categories.map(c => <option key={c.provider_cat_code} value={c.provider_cat_code}>{c.provider_cat_name}</option>)}
                  </Form.Select>
                </Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Sub Category</Form.Label>
                  <Form.Select size="sm" name="provider_subcat_code" value={formData.provider_subcat_code} onChange={handleSubCategoryChange}>
                    <option value="">Select Sub-Category</option>
                    {dropdowns.subCategories.map(s => <option key={s.provider_subcat_code} value={s.provider_subcat_code}>{s.provider_subcat_name}</option>)}
                  </Form.Select>
                </Col>
                {(() => {
                  const selectedSubCat = dropdowns.subCategories.find(s => s.provider_subcat_code === formData.provider_subcat_code);
                  return selectedSubCat?.provider_subcat_name === "Specialist Doctor" && (
                    <Col md={6}><Form.Label className="small fw-bold text-muted">SuperSubCategory</Form.Label>
                      <Form.Select size="sm" name="provider_super_subcat_code" value={formData.provider_super_subcat_code} onChange={handleInputChange}>
                        <option value="">Select SuperSubCategory</option>
                        {dropdowns.specialities.map(sp => <option key={sp.provider_super_subcat_code} value={sp.provider_super_subcat_code}>{sp.provider_super_subcat_name}</option>)}
                      </Form.Select>
                    </Col>
                  );
                })()}
                <Col md={6}><Form.Label className="small fw-bold text-muted">License No.</Form.Label><Form.Control size="sm" name="registration_license_no" value={formData.registration_license_no} required onChange={handleInputChange} /></Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Authority</Form.Label><Form.Control size="sm" name="registration_authority" value={formData.registration_authority} required onChange={handleInputChange} /></Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Experience (Years)</Form.Label><Form.Control size="sm" type="number" name="years_of_experience" value={formData.years_of_experience} required onChange={handleInputChange} /></Col>
              </Row>

              <h6 className="fw-bold text-success mb-3 text-uppercase small">Personal Details</h6>
              <Row className="g-3 mb-4">
                <Col md={6}><Form.Label className="small fw-bold text-muted">First Name</Form.Label><Form.Control size="sm" name="provider_firstname" value={formData.provider_firstname} required onChange={handleInputChange} /></Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Middle Name</Form.Label><Form.Control size="sm" name="provider_middlename" value={formData.provider_middlename} onChange={handleInputChange} /></Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Last Name</Form.Label><Form.Control size="sm" name="provider_lastname" value={formData.provider_lastname} required onChange={handleInputChange} /></Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Gender</Form.Label>
                  <Form.Select size="sm" name="gender" value={formData.gender} required onChange={handleInputChange}>
                    <option value="">Select</option>
                    <option value="0">Male</option>
                    <option value="1">Female</option>
                    <option value="2">Other</option>
                  </Form.Select>
                </Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Email</Form.Label><Form.Control size="sm" type="email" name="email" value={formData.email} required onChange={handleInputChange} /></Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Mobile</Form.Label><Form.Control size="sm" name="mobile_no" value={formData.mobile_no} required onChange={handleInputChange} /></Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Qualifications</Form.Label><Form.Control size="sm" name="qualifications" value={formData.qualifications} required onChange={handleInputChange} /></Col>
              </Row>

              <h6 className="fw-bold text-success mb-3 text-uppercase small">Location & Address</h6>
              <Row className="g-3 mb-4">
                <Col md={12} className="border-bottom pb-3">
                    <button type="button" className="btn btn-dark btn-sm rounded-pill px-3" onClick={getCurrentLocation} disabled={locationLoading}>
                       {locationLoading ? "Detecting..." : "📍 Auto-Detect Location"}
                    </button>
                    <small className="ms-3 text-muted">Lat: {formData.latitude || '0.0'} | Lng: {formData.longitude || '0.0'}</small>
                </Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Country</Form.Label>
                    <Form.Select size="sm" name="country_code" value={formData.country_code} required onChange={handleInputChange}>
                        <option value="">Select Country</option>
                        {dropdowns.countries.map(c => <option key={c.country_code} value={c.country_code}>{c.country_name}</option>)}
                    </Form.Select>
                </Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">State</Form.Label>
                    <Form.Select size="sm" name="state_code" value={formData.state_code} required onChange={handleInputChange} disabled={!formData.country_code}>
                        <option value="">Select State</option>
                        {dropdowns.states.map(s => <option key={s.state_code} value={s.state_code}>{s.state_name}</option>)}
                    </Form.Select>
                </Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">District</Form.Label>
                    <Form.Select size="sm" name="district_code" value={formData.district_code} required onChange={handleInputChange} disabled={!formData.state_code}>
                        <option value="">Select District</option>
                        {dropdowns.districts.map(d => <option key={d.district_code} value={d.district_code}>{d.district_name}</option>)}
                        <option value="OTHER">--- ADD NEW ---</option>
                    </Form.Select>
                </Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">City</Form.Label>
                    <Form.Select size="sm" name="city_code" value={formData.city_code} required onChange={handleInputChange} disabled={!formData.district_code}>
                        <option value="">Select City</option>
                        {dropdowns.cities.map(ct => <option key={ct.city_code} value={ct.city_code}>{ct.city_name}</option>)}
                        <option value="OTHER">--- ADD NEW ---</option>
                    </Form.Select>
                </Col>
                {formData.district_code === "OTHER" && <Col md={6}><Form.Label className="small fw-bold text-danger">New District Name</Form.Label><Form.Control size="sm" name="other_district_name" value={formData.other_district_name} required onChange={handleInputChange} /></Col>}
                {formData.city_code === "OTHER" && <Col md={6}><Form.Label className="small fw-bold text-danger">New City Name</Form.Label><Form.Control size="sm" name="other_city_name" value={formData.other_city_name} required onChange={handleInputChange} /></Col>}
                <Col md={6}><Form.Label className="small fw-bold text-muted">Landmark</Form.Label><Form.Control size="sm" name="landmark" value={formData.landmark} onChange={handleInputChange} /></Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Address Line 1</Form.Label><Form.Control size="sm" name="address1" value={formData.address1} required onChange={handleInputChange} /></Col>
                <Col md={6}><Form.Label className="small fw-bold text-muted">Address Line 2</Form.Label><Form.Control size="sm" name="address2" value={formData.address2} onChange={handleInputChange} /></Col>
                <Col md={6}>
                    <Form.Label className="small fw-bold text-muted">Card Status</Form.Label>
                    <Form.Select size="sm" name="card_status" value={formData.card_status} onChange={handleInputChange}>
                        <option value={1}>Active</option>
                        <option value={0}>Inactive</option>
                    </Form.Select>
                </Col>
              </Row>

              <div className="text-end mt-4 pt-3 border-top">
                <Button variant="success" size="sm" type="submit" className="px-4 me-2">Update Provider</Button>
                <Button variant="secondary" size="sm" onClick={resetForm}>Cancel</Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      ) : (
        <Card className="shadow-sm border-0 bg-surface">
          <TableToolbar 
            search={search} 
            setSearch={setSearch} 
            itemsPerPage={itemsPerPage} 
            setItemsPerPage={setItemsPerPage} 
            setCurrentPage={setCurrentPage} 
          />
          <div className="table-responsive">
            <Table hover className="align-middle mb-0 small">
              <thead className="table-light text-uppercase">
                <tr>
                  <th width="40" className="ps-4"></th>
                  <th>CODE</th>
                  <th>FACILITY</th>
                  <th>NAME</th>
                  <th>Address</th>
                  <th className="text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((p) => (
                  <tr 
                    key={p.provider_code} 
                    onClick={() => setSelectedProvider(p)} 
                    className={selectedProvider?.provider_code === p.provider_code ? "table-primary-light" : ""}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="ps-4">
                      <input 
                        type="checkbox" 
                        checked={selectedProvider?.provider_code === p.provider_code} 
                        readOnly 
                        className="form-check-input" 
                      />
                    </td>
                    <td>{p.provider_code}</td>
                    <td>{p.facility_name}</td>
                    <td>{p.provider_firstname} {p.provider_lastname}</td>
                    <td>{p.address1}, {p.city_code}</td>
                    <td className="text-center">
                        <Badge bg={parseInt(p.card_status) === 1 ? "success" : "danger"}>
                            {parseInt(p.card_status) === 1 ? "ACTIVE" : "INACTIVE"}
                        </Badge>
                    </td>
                  </tr>
                ))}
                {paginatedData.length === 0 && <tr><td colSpan="6" className="text-center py-4">No records found.</td></tr>}
              </tbody>
            </Table>
          </div>
          <BootstrapPagination 
            totalEntries={filteredData.length} 
            itemsPerPage={itemsPerPage} 
            currentPage={currentPage} 
            setCurrentPage={setCurrentPage} 
          />
        </Card>
      )}
    </div>
    </AdminLayout>
  );
};

export default AdminProviders;