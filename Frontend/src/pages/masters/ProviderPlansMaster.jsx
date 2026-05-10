import React, { useState } from 'react';
import { useCrud, useTable, BootstrapPagination, TableToolbar, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import { Row, Col, Card, Button, Badge, Form, Table, Spinner } from 'react-bootstrap';
import AdminLayout from '../admin/AdminLayout';
import { CreditCard, Shield, Star, Crown, Plus, Edit, Trash2 } from 'lucide-react';

const ProviderPlansMaster = () => {
  /* ================= DATA FETCHING ================= */
  const { data, loading, refresh, createItem, updateItem, deleteItem } = useCrud("provider_plan/");

  /* ================= UI STATES ================= */
  const [showForm, setShowForm] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  /* ================= TABLE LOGIC (GENERIC) ================= */
  const { 
    search, setSearch, 
    currentPage, setCurrentPage, 
    itemsPerPage, setItemsPerPage, 
    paginatedData, 
    effectiveItemsPerPage, 
    filteredData 
  } = useTable(data);

  const initialFormState = {
    plan_code: "",
    plan_name: "",
    plan_description: "",
    monthly_price: 0,
    annual_price: 0,
    free_trial_months: 12,
    features: "",
    highlight: "",
    status: 1,
    sort_order: 0,
  };

  const [formData, setFormData] = useState(initialFormState);
  const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
  const [showConfirm, setShowConfirm] = useState(false);

  /* ================= HELPERS ================= */
  const showModal = (message, type = "success") => setModal({ message, visible: true, type });

  const resetForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setSelectedPlan(null);
    setFormData(initialFormState);
  };

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    let processedValue = value;
    
    if (name === "status" || name === "sort_order" || name === "free_trial_months") {
      processedValue = parseInt(value) || 0;
    } else if (name === "monthly_price" || name === "annual_price") {
      processedValue = parseFloat(value) || 0;
    }
    
    setFormData({ ...formData, [name]: processedValue });
  };

  /* ================= CRUD OPERATIONS ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Convert features from text area to JSON array
      let featuresArray = [];
      if (formData.features) {
        featuresArray = formData.features.split('\n').filter(f => f.trim()).map(f => f.trim());
      }
      
      const dataPayload = {
        ...formData,
        features: JSON.stringify(featuresArray)
      };

      const endpoint = isEdit 
        ? `provider_plan/update/${formData.plan_code}/` 
        : `provider_plan/create/`;
      
      const result = isEdit 
        ? await updateItem(endpoint, dataPayload) 
        : await createItem(endpoint, dataPayload);

      if (result.success) {
        showModal(`Provider Plan ${isEdit ? "updated" : "created"} successfully!`);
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

    const result = await deleteItem(`provider_plan/delete/${selectedPlan.plan_code}/`);
    if (result.success) {
      showModal("Provider Plan deleted successfully!");
      setSelectedPlan(null);
    } else {
      showModal(result.error || "Delete failed!", "error");
    }
  };

  const handleEdit = (plan) => {
    // Convert features JSON back to text area format
    let featuresText = "";
    if (plan.features) {
      try {
        const featuresArray = JSON.parse(plan.features);
        if (Array.isArray(featuresArray)) {
          featuresText = featuresArray.join('\n');
        }
      } catch (e) {
        featuresText = plan.features;
      }
    }
    
    setFormData({
      ...plan,
      features: featuresText,
      status: parseInt(plan.status) || 1,
      sort_order: parseInt(plan.sort_order) || 0,
      free_trial_months: parseInt(plan.free_trial_months) || 12,
      monthly_price: parseFloat(plan.monthly_price) || 0,
      annual_price: parseFloat(plan.annual_price) || 0,
    });
    setSelectedPlan(plan);
    setIsEdit(true);
    setShowForm(true);
  };

  const getPlanIcon = (planCode) => {
    if (planCode?.includes('BASIC')) return Shield;
    if (planCode?.includes('PROFESSIONAL')) return Star;
    if (planCode?.includes('PREMIUM')) return Crown;
    return CreditCard;
  };

  const getPlanColor = (planCode) => {
    if (planCode?.includes('BASIC')) return 'primary';
    if (planCode?.includes('PROFESSIONAL')) return 'success';
    if (planCode?.includes('PREMIUM')) return 'warning';
    return 'info';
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

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4 bg-surface p-3 rounded shadow-sm border-start border-success border-4">
        <div>
          <h4 className="fw-bold mb-0 text-success">Provider Plans Master</h4>
          <p className="text-muted small mb-0">Manage provider subscription plans and pricing</p>
        </div>
        {!showForm && (
          <div className="d-flex gap-2">
            <Button variant="success" size="sm" onClick={() => setShowForm(true)}>
              <Plus className="me-1" size={16} />
              Add New Plan
            </Button>
            {selectedPlan && (
              <>
                <Button 
                    variant="warning" 
                    size="sm" 
                    className="text-white"
                    onClick={() => handleEdit(selectedPlan)}
                >
                  <Edit className="me-1" size={16} />
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => setShowConfirm(true)}>
                  <Trash2 className="me-1" size={16} />
                  Delete
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* FORM SECTION */}
      {showForm && (
        <Card className="mb-4 shadow-sm border-0">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold">{isEdit ? "Edit" : "Add"} Provider Plan</h5>
              <Button variant="outline-secondary" size="sm" onClick={resetForm}>Cancel</Button>
            </div>
            
            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Plan Code *</Form.Label>
                    <Form.Control
                      type="text"
                      name="plan_code"
                      value={formData.plan_code}
                      onChange={handleInputChange}
                      placeholder="e.g., PPLAN_BASIC"
                      required
                      disabled={isEdit}
                    />
                    <Form.Text className="text-muted">Unique identifier for the plan</Form.Text>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Plan Name *</Form.Label>
                    <Form.Control
                      type="text"
                      name="plan_name"
                      value={formData.plan_name}
                      onChange={handleInputChange}
                      placeholder="e.g., Basic Plan"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={12}>
                  <Form.Group className="mb-3">
                    <Form.Label>Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      name="plan_description"
                      value={formData.plan_description}
                      onChange={handleInputChange}
                      placeholder="Brief description of the plan"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Monthly Price (₹)</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      min="0"
                      name="monthly_price"
                      value={formData.monthly_price}
                      onChange={handleInputChange}
                      placeholder="0.00"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Annual Price (₹)</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      min="0"
                      name="annual_price"
                      value={formData.annual_price}
                      onChange={handleInputChange}
                      placeholder="0.00"
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Free Trial (Months)</Form.Label>
                    <Form.Control
                      type="number"
                      min="0"
                      name="free_trial_months"
                      value={formData.free_trial_months}
                      onChange={handleInputChange}
                      placeholder="12"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={8}>
                  <Form.Group className="mb-3">
                    <Form.Label>Features (one per line)</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={6}
                      name="features"
                      value={formData.features}
                      onChange={handleInputChange}
                      placeholder="Patient Management&#10;Appointment Scheduling&#10;Basic Analytics&#10;Email Support"
                    />
                    <Form.Text className="text-muted">Enter each feature on a new line</Form.Text>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Highlight</Form.Label>
                    <Form.Control
                      type="text"
                      name="highlight"
                      value={formData.highlight}
                      onChange={handleInputChange}
                      placeholder="Most Popular"
                    />
                    <Form.Text className="text-muted">Optional badge text</Form.Text>
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Sort Order</Form.Label>
                    <Form.Control
                      type="number"
                      name="sort_order"
                      value={formData.sort_order}
                      onChange={handleInputChange}
                      placeholder="0"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Status</Form.Label>
                    <Form.Select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                    >
                      <option value={1}>Active</option>
                      <option value={0}>Inactive</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-flex gap-2">
                <Button type="submit" variant="success">
                  {isEdit ? "Update" : "Create"} Plan
                </Button>
                <Button type="button" variant="outline-secondary" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      )}

      {/* TABLE SECTION */}
      {!showForm && (
        <Card className="shadow-sm border-0">
          <Card.Body className="p-0">
            {/* TABLE TOOLBAR */}
            <TableToolbar 
              search={search} 
              setSearch={setSearch} 
              itemsPerPage={itemsPerPage} 
              setItemsPerPage={setItemsPerPage}
              totalItems={filteredData.length}
              placeholder="Search plans..."
            />

            {/* TABLE */}
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Plan</th>
                  <th>Pricing</th>
                  <th>Trial</th>
                  <th>Features</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((plan) => {
                  const PlanIcon = getPlanIcon(plan.plan_code);
                  const planColor = getPlanColor(plan.plan_code);
                  let featuresArray = [];
                  
                  try {
                    if (plan.features) {
                      featuresArray = JSON.parse(plan.features);
                    }
                  } catch (e) {
                    featuresArray = [];
                  }

                  return (
                    <tr 
                      key={plan.plan_code}
                      className={selectedPlan?.plan_code === plan.plan_code ? "table-active" : ""}
                      onClick={() => setSelectedPlan(plan)}
                      style={{ cursor: "pointer" }}
                    >
                      <td>
                        <div className="d-flex align-items-center">
                          <div className={`me-3 p-2 rounded bg-${planColor} bg-opacity-10`}>
                            <PlanIcon className={`text-${planColor}`} size={20} />
                          </div>
                          <div>
                            <div className="fw-bold">{plan.plan_name}</div>
                            <small className="text-muted">{plan.plan_code}</small>
                            {plan.highlight && (
                              <Badge bg={planColor} className="ms-2 small">
                                {plan.highlight}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>
                          {plan.monthly_price > 0 && (
                            <div>₹{Number(plan.monthly_price).toLocaleString()}/month</div>
                          )}
                          {plan.annual_price > 0 && (
                            <div className="text-muted small">₹{Number(plan.annual_price).toLocaleString()}/year</div>
                          )}
                          {plan.monthly_price === 0 && plan.annual_price === 0 && (
                            <Badge bg="success">Free</Badge>
                          )}
                        </div>
                      </td>
                      <td>
                        <Badge bg="info">
                          {plan.free_trial_months || 0} months
                        </Badge>
                      </td>
                      <td>
                        <div className="small">
                          {featuresArray.length > 0 ? (
                            <>
                              {featuresArray.slice(0, 2).map((feature, idx) => (
                                <div key={idx}>• {feature}</div>
                              ))}
                              {featuresArray.length > 2 && (
                                <div className="text-muted">+{featuresArray.length - 2} more</div>
                              )}
                            </>
                          ) : (
                            <span className="text-muted">No features</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <Badge bg={plan.status === 1 ? "success" : "secondary"}>
                          {plan.status === 1 ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(plan);
                            }}
                          >
                            <Edit size={14} />
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPlan(plan);
                              setShowConfirm(true);
                            }}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>

            {/* PAGINATION */}
            {filteredData.length > effectiveItemsPerPage && (
              <div className="p-3 bg-light border-top">
                <BootstrapPagination 
                  currentPage={currentPage} 
                  setCurrentPage={setCurrentPage} 
                  totalItems={filteredData.length} 
                  itemsPerPage={effectiveItemsPerPage}
                />
              </div>
            )}

            {filteredData.length === 0 && (
              <div className="text-center py-5">
                <CreditCard className="text-muted mb-3" size={48} />
                <p className="text-muted">No provider plans found</p>
              </div>
            )}
          </Card.Body>
        </Card>
      )}
    </div>
    </AdminLayout>
  );
};

export default ProviderPlansMaster;