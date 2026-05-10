import React, { useState } from 'react';
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import { Row, Col, Card, Button, Badge, Form, Table, Spinner } from 'react-bootstrap';
import AdminLayout from '../admin/AdminLayout';
import { get_domain } from '../../utils/domain';

const SubscriptionPlansMaster = () => {
  /* ================= DATA FETCHING ================= */
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("subscription_plan/");

  /* ================= UI STATES ================= */
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all"); // "all", "1" (active), "0" (inactive)

  /* ================= TABLE LOGIC (GENERIC) ================= */
  const statusFilteredData = statusFilter === "all"
    ? data
    : data.filter(p => String(p.status) === statusFilter);

  const { 
    search, setSearch, 
    currentPage, setCurrentPage, 
    itemsPerPage, setItemsPerPage, 
    paginatedData, 
    effectiveItemsPerPage, 
    filteredData 
  } = useTable(statusFilteredData);

  const initialFormState = {
    plan_code: "",
    plan_name: "",
    plan_description: "",
    duration_months: 12,
    price: "",
    discount_percentage: "",
    status: 1,
    welcome_letter_template: null,
    brochure_template: null,
    receipt_template: null,
  };

  const [formData, setFormData] = useState(initialFormState);
  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= HELPERS ================= */
  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  const getFullFileUrl = (url) => {
    if (!url) return '#';
    if (url.startsWith('http')) return url;
    const base = get_domain().replace(/\/$/, '');
    return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedPlan(null);
    setFormData(initialFormState);
  };

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      setFormData({ ...formData, [name]: files[0] });
    } else {
      const processedValue = name === "status" ? parseInt(value) : value;
      setFormData({ ...formData, [name]: processedValue });
    }
  };

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataPayload = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null) {
          if (isEdit && typeof formData[key] === "string" && key.includes("template")) return; 
          dataPayload.append(key, formData[key]);
        }
      });

      const endpoint = isEdit 
        ? `subscription_plan/update/${formData.plan_code}/` 
        : `subscription_plan/create/`;
      
      const result = isEdit 
        ? await updateItem(endpoint, dataPayload) 
        : await createItem(endpoint, dataPayload);

      if (result.success) {
        showModal(`Plan ${isEdit ? "updated" : "created"} successfully!`);
        resetForm();
      } else {
        showModal(result.error || "Operation failed", "error");
      }
    } catch (err) {
      showModal("Unexpected Error occurred", "error");
    }
  };

  const handleDelete = async () => {
    if (!selectedPlan) return;

    const result = await deleteItem(`subscription_plan/delete/${selectedPlan.plan_code}/`);
    if (result.success) {
      showModal("Plan deleted successfully!");
      setSelectedPlan(null);
    } else {
      showModal(result.error || "Delete failed!", "error");
    }
  };

  if (loading) return (
    <AdminLayout>
      <div className="vh-100 d-flex justify-content-center align-items-center bg-surface">
        <Spinner animation="border" variant="success" />
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
    <div className="container-fluid py-4 px-4 bg-surface min-vh-100">
      {/* MODAL NOTIFICATION */}
      {modal.visible && (
        <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.8)", zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content shadow border-0 text-center p-4">
                <div className={`mb-3 ${modal.type === "success" ? "text-success" : "text-danger"}`}>
                  <i className={`bi ${modal.type === "success" ? "bi-check-circle-fill" : "bi-x-circle-fill"}`} style={{ fontSize: "3rem" }}></i>
                </div>
              <h5 className="fw-bold">{modal.type === "success" ? "Success" : "Error"}</h5>
              <p className="text-muted small">{modal.message}</p>
              <button className="btn btn-success w-100 rounded-pill" onClick={() => setModal({ ...modal, visible: false })}>OK</button>
            </div>
          </div>
        </div>
      )}
      <ConfirmDeleteModal visible={showConfirm} onConfirm={() => { setShowConfirm(false); handleDelete(); }} onCancel={() => setShowConfirm(false)} />

      {/* HEADER - Styled with Dark Navy Background */}
      <div className="d-flex justify-content-between align-items-center mb-4 bg-surface p-3 rounded shadow-sm border-start border-success border-4">
        <div>
          <h4 className="fw-bold mb-0 text-success">Subscription Master</h4>
        </div>
        {!showForm && (
          <div className="d-flex gap-2">
            <Button variant="success" size="sm" onClick={() => setShowForm(true)}>+ Add New</Button>
            {selectedPlan && (
              <>
                <Button 
                    variant="warning" 
                    size="sm" 
                    className="text-white"
                    onClick={() => { 
                        setFormData({ 
                            ...selectedPlan, 
                            status: parseInt(selectedPlan.status) || 0 
                        }); 
                        setIsEdit(true); 
                        setShowForm(true); 
                    }}
                >Edit</Button>
                <Button variant="danger" size="sm" onClick={() => setShowConfirm(true)}>Delete</Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* FORM SECTION */}
      {showForm && (
        <Card className="border-0 shadow-sm mb-4 bg-surface">
          <Card.Body className="p-4">
            <h6 className="fw-bold mb-4 text-success">{isEdit ? "EDIT SUBSCRIPTION PLAN" : "ADD NEW SUBSCRIPTION PLAN"}</h6>
            <Form onSubmit={handleSubmit}>
              <Row className="g-3">
                <Col md={6}>
                  <Form.Label className="small fw-bold text-muted">Plan Code</Form.Label>
                  <Form.Control name="plan_code" className="text-uppercase" value={formData.plan_code} disabled={isEdit} required onChange={handleInputChange} />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-bold text-muted">Plan Name</Form.Label>
                  <Form.Control name="plan_name" value={formData.plan_name} required onChange={handleInputChange} />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-bold text-muted">Price (₹)</Form.Label>
                  <Form.Control name="price" type="number" value={formData.price} required onChange={handleInputChange} />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-bold text-muted">Duration (Months)</Form.Label>
                  <Form.Control name="duration_months" type="number" value={formData.duration_months} onChange={handleInputChange} />
                </Col>
                <Col md={6}>
                  <Form.Label className="small fw-bold text-muted">Discount %</Form.Label>
                  <Form.Control name="discount_percentage" type="number" value={formData.discount_percentage} onChange={handleInputChange} />
                </Col>
                <Col md={6}>
                    <Form.Label className="small fw-bold text-muted">Status</Form.Label>
                    <Form.Select name="status" value={formData.status} onChange={handleInputChange}>
                        <option value={1}>Active</option>
                        <option value={0}>Inactive</option>
                    </Form.Select>
                </Col>
                <Col md={12}>
                  <Form.Label className="small fw-bold text-muted">Description</Form.Label>
                  <Form.Control name="plan_description" as="textarea" rows={3} value={formData.plan_description} onChange={handleInputChange} />
                </Col>

                {/* File Uploads */}
                {["welcome_letter_template", "brochure_template", "receipt_template"].map((field) => (
                  <Col md={4} key={field}>
                    <Form.Label className="small fw-bold text-muted text-uppercase">
                      {field.replace(/_/g, " ")}
                    </Form.Label>
                    <Form.Control name={field} type="file" accept=".pdf" onChange={handleInputChange} />
                    {isEdit && formData[field] && typeof formData[field] === "string" && (
                      <div className="mt-2 p-2 border border-secondary rounded bg-dark d-flex align-items-center">
                        <a href={getFullFileUrl(formData[field])} target="_blank" rel="noopener noreferrer" className="small text-success text-truncate text-decoration-none fw-bold">
                          VIEW CURRENT PDF
                        </a>
                      </div>
                    )}
                  </Col>
                ))}
              </Row>

              <div className="text-end border-top border-secondary pt-3 mt-4">
                <Button variant="success" type="submit" className="me-2 px-4">{isEdit ? "UPDATE PLAN" : "SAVE PLAN"}</Button>
                <Button variant="secondary" onClick={resetForm}>CANCEL</Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      )}

      {/* TABLE SECTION */}
      {!showForm && (
        <Card className="border-0 shadow-sm bg-surface">
          <TableToolbar 
            itemsPerPage={itemsPerPage} 
            setItemsPerPage={setItemsPerPage} 
            search={search} 
            setSearch={setSearch} 
            setCurrentPage={setCurrentPage} 
          />
          <div className="px-3 pb-2 d-flex align-items-center gap-2">
            <span className="small text-muted fw-bold">Status:</span>
            {["all", "1", "0"].map(val => (
              <Button
                key={val}
                size="sm"
                variant={statusFilter === val ? (val === "1" ? "success" : val === "0" ? "danger" : "primary") : "outline-secondary"}
                className="px-3 py-0"
                onClick={() => { setStatusFilter(val); setCurrentPage(1); }}
              >
                {val === "all" ? "All" : val === "1" ? "Active" : "Inactive"}
              </Button>
            ))}
          </div>
          <div className="table-responsive">
            <Table hover align="middle" className="mb-0 text-nowrap">
              <thead className="small fw-bold text-uppercase">
                <tr>
                  <th width="50" className="ps-4"></th>
                  <th>Plan Code</th>
                  <th>Plan Name</th>
                  <th>Duration</th>
                  <th>Pricing</th>
                  <th className="text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.length > 0 ? (
                    paginatedData.map((p) => (
                    <tr 
                        key={p.plan_code} 
                        onClick={() => setSelectedPlan(selectedPlan?.plan_code === p.plan_code ? null : p)} 
                        className={selectedPlan?.plan_code === p.plan_code ? "table-primary-light" : ""} 
                        style={{ cursor: 'pointer' }}
                    >
                        <td className="ps-4">
                            <Form.Check checked={selectedPlan?.plan_code === p.plan_code} readOnly />
                        </td>
                        <td>{p.plan_code}</td>
                        <td>{p.plan_name}</td>
                        <td>{p.duration_months} Months</td>
                        <td>₹{p.price}</td>
                        <td className="text-center">
                        <Badge bg={parseInt(p.status) === 1 ? "success" : "danger"}>
                            {parseInt(p.status) === 1 ? "ACTIVE" : "INACTIVE"}
                        </Badge>
                        </td>
                    </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan="6" className="text-center py-5 text-muted">No records found matching your search.</td>
                    </tr>
                )}
              </tbody>
            </Table>
          </div>
          <BootstrapPagination 
            totalEntries={filteredData.length} 
            itemsPerPage={effectiveItemsPerPage} 
            currentPage={currentPage} 
            setCurrentPage={setCurrentPage} 
          />
        </Card>
      )}
    </div>
    </AdminLayout>
  );
};

export default SubscriptionPlansMaster;