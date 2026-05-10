import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card, Button, Table, Badge } from 'react-bootstrap';
import api from "../../utils/domain"; 
import { useCrud, useTable, TableToolbar, BootstrapPagination, ConfirmDeleteModal } from "../../components/common/BaseCRUD";
import AdminLayout from '../admin/AdminLayout';

const AdminSubscribers = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const { data, loading: crudLoading, refresh } = useCrud("subscribers/");

    const {
        search, setSearch,
        currentPage, setCurrentPage,
        itemsPerPage, setItemsPerPage,
        filteredData,
        paginatedData,
        effectiveItemsPerPage
    } = useTable(data, 10);

    const [selectedSubscriber, setSelectedSubscriber] = useState(null);
    const [modal, setModal] = useState({ message: "", visible: false, type: "success" });
    const [showConfirm, setShowConfirm] = useState(false);

    const showModalMsg = (message, type = "success") => setModal({ message, visible: true, type });

    const handleEditClick = (subscriber) => {
        // Open shared signup page for editing via router state
        navigate('/subscriber/signup', { state: { fromAdmin: true, edit: true, subscriber } });
    };

    const handleAddNew = () => {
        navigate('/subscriber/signup', { state: { fromAdmin: true } });
    };

    const handleDelete = async () => {
        if (!selectedSubscriber) return;
        try {
            await api.delete(`subscribers/delete/${selectedSubscriber.subscriber_code}/`);
            showModalMsg("Deleted successfully!", "success");
            setSelectedSubscriber(null);
            refresh();
        } catch (err) {
            showModalMsg("Failed to delete.", "error");
        }
    };

    if (crudLoading) return (
      <AdminLayout>
        <div className="d-flex justify-content-center align-items-center vh-100">Loading...</div>
      </AdminLayout>
    );

    return (
        <AdminLayout>
        <div className="container-fluid py-4 px-4">
            {modal.visible && (
                <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.6)", zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content bg-surface text-center p-4">
                            <h5 className={modal.type === "success" ? "text-success" : "text-danger"}>{modal.type === "success" ? "SUCCESS" : "ERROR"}</h5>
                            <p className="small text-muted">{modal.message}</p>
                            <Button variant="success" size="sm" className="w-25 mx-auto" onClick={() => setModal({ ...modal, visible: false })}>OK</Button>
                        </div>
                    </div>
                </div>
            )}
            <ConfirmDeleteModal visible={showConfirm} onConfirm={() => { setShowConfirm(false); handleDelete(); }} onCancel={() => setShowConfirm(false)} />

            <div className="d-flex justify-content-between align-items-center mb-4 bg-surface p-3 rounded shadow-sm header-container-navy">
                <div><h4 className="fw-bold mb-0">Subscriber Master</h4></div>
                <div className="d-flex gap-2">
                    <Button variant="success" size="sm" onClick={handleAddNew}>+ Add New</Button>
                    {selectedSubscriber && (
                        <>
                            <Button variant="warning" size="sm" onClick={() => handleEditClick(selectedSubscriber)}>Edit</Button>
                            <Button variant="danger" size="sm" onClick={() => setShowConfirm(true)}>Delete</Button>
                        </>
                    )}
                </div>
            </div>

            <Card className="shadow-sm border-0 bg-surface">
                <TableToolbar 
                    search={search} setSearch={setSearch} 
                    itemsPerPage={itemsPerPage} setItemsPerPage={setItemsPerPage} 
                    setCurrentPage={setCurrentPage} 
                />
                <Table hover responsive className="mb-0">
                    <thead className="small">
                        <tr>
                            <th className="ps-4" width="40"></th>
                            <th>CODE</th>
                            <th>NAME</th>
                            <th>EMAIL</th>
                            <th>MOBILE</th>
                            <th className="text-center">STATUS</th>
                        </tr>
                    </thead>
                    <tbody className="small">
                        {paginatedData.map(s => (
                            <tr key={s.subscriber_code} onClick={() => setSelectedSubscriber(s)} style={{ cursor: 'pointer' }} 
                                className={selectedSubscriber?.subscriber_code === s.subscriber_code ? "table-primary-light" : ""}>
                                <td className="ps-4 text-center">
                                    <input type="checkbox" checked={selectedSubscriber?.subscriber_code === s.subscriber_code} readOnly className="form-check-input" />
                                </td>
                                <td>{s.subscriber_code}</td>
                                <td>{s.subscriber_firstname} {s.subscriber_lastname}</td>
                                <td>{s.email}</td>
                                <td>{s.mobile}</td>
                                <td className="text-center">
                                    <Badge bg={parseInt(s.card_status) === 1 ? "success" : "danger"}>
                                        {parseInt(s.card_status) === 1 ? "ACTIVE" : "INACTIVE"}
                                    </Badge>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
                <BootstrapPagination totalEntries={filteredData.length} itemsPerPage={effectiveItemsPerPage} currentPage={currentPage} setCurrentPage={setCurrentPage} />
            </Card>
        </div>
        </AdminLayout>
    );
};

export default AdminSubscribers;
