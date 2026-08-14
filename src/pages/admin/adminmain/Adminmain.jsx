import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
  FaUserTie, 
  FaClipboardList, 
  FaCogs, 
  FaTrash, 
  FaEdit, 
  FaPlus, 
  FaCheck, 
  FaTimes, 
  FaBriefcase,
  FaSpinner,
  FaExclamationTriangle,
  FaSignOutAlt,
  FaVideo
} from 'react-icons/fa';
import { supabase } from '../../../supabase/supabase';
import './adminmain.css';

const AdminMain = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('arizalar');
  const [requests, setRequests] = useState([]);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form maydonlari uchun State
  const [newField, setNewField] = useState({
    label: '',
    placeholder: '',
    type: 'text'
  });

  // Field Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingField, setEditingField] = useState(null);

  // Field Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingFieldId, setDeletingFieldId] = useState(null);

  // Request Delete Modal State
  const [isDeleteRequestModalOpen, setIsDeleteRequestModalOpen] = useState(false);
  const [deletingRequestId, setDeletingRequestId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const { data: requestsData, error: reqError } = await supabase
        .from('job_applications')
        .select('*')
        .order('id', { ascending: false });

      if (reqError) throw reqError;
      setRequests(requestsData || []);

      const { data: fieldsData, error: fieldError } = await supabase
        .from('form_fields')
        .select('*')
        .order('id', { ascending: true });

      if (fieldError) throw fieldError;
      setFields(fieldsData || []);

    } catch (error) {
      console.error("Yuklashda xatolik:", error.message);
      toast.error("Ma'lumotlarni yuklab bo'lmadi");
    } finally {
      setLoading(false);
    }
  };

  const generateVariableName = (label) => {
    return label
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_ ]/g, '')
      .replace(/\s+/g, '_');
  };

  // --- ARIZA OPERATSIYALARI ---

  const openDeleteRequestModal = (id) => {
    setDeletingRequestId(id);
    setIsDeleteRequestModalOpen(true);
  };

  const handleConfirmDeleteRequest = async () => {
    if (!deletingRequestId) return;

    try {
      const { error } = await supabase
        .from('job_applications')
        .delete()
        .eq('id', deletingRequestId);

      if (error) throw error;

      setRequests((prev) => prev.filter((req) => req.id !== deletingRequestId));
      toast.info("Ariza o'chirildi!");
      setIsDeleteRequestModalOpen(false);
      setDeletingRequestId(null);
    } catch (error) {
      console.error("Arizani o'chirishda xatolik:", error.message);
      toast.error("Arizani o'chirishda xatolik");
    }
  };

  // --- INPUT QO'SHISH ---

  const handleAddField = async (e) => {
    e.preventDefault();
    if (!newField.label) {
      toast.error("Input nomini (Sarlavha) kiriting!");
      return;
    }

    const fieldData = {
      label: newField.label,
      name: generateVariableName(newField.label) || 'input_' + Date.now(),
      placeholder: newField.placeholder,
      type: newField.type
    };

    try {
      const { data, error } = await supabase
        .from('form_fields')
        .insert([fieldData])
        .select();

      if (error) throw error;

      if (data && data.length > 0) {
        setFields((prev) => [...prev, data[0]]);
        toast.success("Yangi input maydoni qo'shildi!");
      }

      setNewField({ label: '', placeholder: '', type: 'text' });
    } catch (error) {
      console.error("Qo'shish xatosi:", error.message);
      toast.error("Input qo'shishda xatolik yuz berdi");
    }
  };

  // --- EDIT MODAL OPERATSIYALARI ---

  const openEditModal = (field) => {
    setEditingField({ ...field });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingField.label) {
      toast.error("Sarlavhani bo'sh qoldirmang!");
      return;
    }

    try {
      const updatedData = {
        label: editingField.label,
        name: generateVariableName(editingField.label) || editingField.name,
        placeholder: editingField.placeholder,
        type: editingField.type
      };

      const { error } = await supabase
        .from('form_fields')
        .update(updatedData)
        .eq('id', editingField.id);

      if (error) throw error;

      setFields((prev) =>
        prev.map((f) => (f.id === editingField.id ? { ...f, ...updatedData } : f))
      );

      toast.success("Input muvaffaqiyatli tahrirlandi!");
      setIsEditModalOpen(false);
      setEditingField(null);
    } catch (error) {
      console.error("Tahrirlash xatosi:", error.message);
      toast.error("Tahrirlashda xatolik yuz berdi");
    }
  };

  // --- DELETE FIELD MODAL OPERATSIYALARI ---

  const openDeleteModal = (id) => {
    setDeletingFieldId(id);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingFieldId) return;

    try {
      const { error } = await supabase
        .from('form_fields')
        .delete()
        .eq('id', deletingFieldId);

      if (error) throw error;

      setFields((prev) => prev.filter((f) => f.id !== deletingFieldId));
      toast.info("Input maydoni o'chirildi!");
      setIsDeleteModalOpen(false);
      setDeletingFieldId(null);
    } catch (error) {
      console.error("O'chirish xatosi:", error.message);
      toast.error("O'chirishda xatolik yuz berdi");
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <FaSpinner className="spin" />
        <p>Admin paneli yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <div className="admin-container">
      {/* HEADER */}
      <header className="admin-header">
        <div className="header-left">
          <div className="logo-area">
            <FaUserTie className="admin-icon" />
            <span>Restoran Admin</span>
          </div>

          {/* CHIQISH TUGMASI */}
          {onLogout && (
            <button className="btn-logout" onClick={onLogout}>
              <FaSignOutAlt /> <span>Chiqish</span>
            </button>
          )}
        </div>

        <nav className="admin-nav">
          <button 
            className={`nav-btn ${activeTab === 'arizalar' ? 'active' : ''}`}
            onClick={() => setActiveTab('arizalar')}
          >
            <FaClipboardList /> <span>Arizalar ({requests.length})</span>
          </button>
          <button 
            className={`nav-btn ${activeTab === 'form_builder' ? 'active' : ''}`}
            onClick={() => setActiveTab('form_builder')}
          >
            <FaCogs /> <span>Inputlarni Boshqarish</span>
          </button>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        {activeTab === 'arizalar' && (
          <section className="tab-section">
            <h2>Userlardan kelgan arizalar</h2>
            
            <div className="requests-grid">
              {requests.length === 0 ? (
                <div className="empty-box">Hozircha hech qanday ariza kelmagan.</div>
              ) : (
                requests.map((item) => (
                  <div key={item.id} className="request-card">
                    <div className="card-top">
                      <span className="badge"><FaBriefcase /> {item.lavozim || 'Noma\'lum'}</span>
                      <span className="date">{new Date(item.created_at || Date.now()).toLocaleDateString()}</span>
                    </div>

                    <div className="card-body">
                      <div className="info-row"><strong>Oylik maosh:</strong> <span>{item.oylik_maosh || '-'}</span></div>
                      <div className="info-row"><strong>Yosh:</strong> <span>{item.yosh || '-'}</span></div>
                      <div className="info-row"><strong>Ish kunlari:</strong> <span>{item.ish_kunlari || '-'}</span></div>
                      <div className="info-row"><strong>Ish vaqti:</strong> <span>{item.ish_vaqti || '-'}</span></div>
                      <div className="info-row"><strong>Telefon:</strong> <span>{item.telefon_raqam || '-'}</span></div>
                      <div className="info-row"><strong>Imkoniyatlar:</strong> <span>{item.imkoniyatlar || '-'}</span></div>
                      <div className="info-row"><strong>Talablar:</strong> <span>{item.talablar || '-'}</span></div>

                      {/* EXTRA DATA */}
                      {item.extra_data && Object.keys(item.extra_data).length > 0 && (
                        <div className="extra-box">
                          {Object.entries(item.extra_data).map(([key, val]) => (
                            <div key={key} className="info-row">
                              <strong>{key}:</strong> <span>{val || '-'}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* VIDEO BIRIKTIRILGAN BO'LSA KO'RSATISH */}
                      {item.video_url && (
                        <div className="video-container" style={{ marginTop: '12px' }}>
                          <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', color: '#2563eb' }}>
                            <FaVideo /> Biriktirilgan video:
                          </strong>
                          <video 
                            src={item.video_url} 
                            controls 
                            style={{ width: '100%', borderRadius: '8px', maxHeight: '220px', backgroundColor: '#000' }} 
                          />
                        </div>
                      )}
                    </div>

                    <div className="card-actions">
                      <button className="btn-delete" style={{ width: '100%' }} onClick={() => openDeleteRequestModal(item.id)}>
                        <FaTrash /> Arizani o'chirish
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {activeTab === 'form_builder' && (
          <section className="tab-section">
            <h2>User Formasi uchun Inputlarni Boshqarish</h2>

            {/* QO'SHISH FORMASI */}
            <form className="field-form" onSubmit={handleAddField}>
              <h3>Yangi Maydoni Qo'shish</h3>
              
              <div className="form-row">
                <input 
                  type="text" 
                  placeholder="Input nomi (masalan: Ish tajribasi)" 
                  value={newField.label}
                  onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                />
                <input 
                  type="text" 
                  placeholder="Placeholder (masalan: 2 yil deb yozing)" 
                  value={newField.placeholder}
                  onChange={(e) => setNewField({ ...newField, placeholder: e.target.value })}
                />
                <select 
                  value={newField.type} 
                  onChange={(e) => setNewField({ ...newField, type: e.target.value })}
                >
                  <option value="text">Input (Text)</option>
                  <option value="textarea">Textarea (Katta matn)</option>
                  <option value="number">Raqam (Number)</option>
                </select>

                <button type="submit" className="btn-add">
                  <FaPlus /> Qo'shish
                </button>
              </div>
            </form>

            {/* JADVAL */}
            <div className="fields-list">
              <h3>Mavjud Input Maydonlari ({fields.length} ta)</h3>
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>№</th>
                      <th>Input Nomi (Sarlavha)</th>
                      <th>Turi</th>
                      <th>Placeholder</th>
                      <th>Amallar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map((field, idx) => (
                      <tr key={field.id}>
                        <td>{idx + 1}</td>
                        <td><strong>{field.label}</strong></td>
                        <td>{field.type}</td>
                        <td>{field.placeholder || '-'}</td>
                        <td className="actions-cell">
                          <button 
                            type="button" 
                            className="action-btn edit" 
                            onClick={() => openEditModal(field)}
                          >
                            <FaEdit />
                          </button>
                          <button 
                            type="button" 
                            className="action-btn delete" 
                            onClick={() => openDeleteModal(field.id)}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* EDIT MODAL */}
      {isEditModalOpen && editingField && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Input Maydonini Tahrirlash</h3>
              <button className="modal-close" onClick={() => setIsEditModalOpen(false)}>
                <FaTimes />
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-group">
                <label>Input nomi (Sarlavha):</label>
                <input 
                  type="text" 
                  value={editingField.label}
                  onChange={(e) => setEditingField({ ...editingField, label: e.target.value })}
                />
              </div>

              <div className="modal-group">
                <label>Placeholder:</label>
                <input 
                  type="text" 
                  value={editingField.placeholder || ''}
                  onChange={(e) => setEditingField({ ...editingField, placeholder: e.target.value })}
                />
              </div>

              <div className="modal-group">
                <label>Input turi:</label>
                <select 
                  value={editingField.type || 'text'} 
                  onChange={(e) => setEditingField({ ...editingField, type: e.target.value })}
                >
                  <option value="text">Input (Text)</option>
                  <option value="textarea">Textarea (Katta matn)</option>
                  <option value="number">Raqam (Number)</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setIsEditModalOpen(false)}>
                Bekor qilish
              </button>
              <button className="btn-save" onClick={handleSaveEdit}>
                <FaCheck /> Saqlash
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE FIELD MODAL */}
      {isDeleteModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content delete-modal">
            <div className="modal-body text-center">
              <FaExclamationTriangle className="delete-warning-icon" />
              <h3>Rostdan ham ushbu inputni o'chirmoqchimisiz?</h3>
              <p>O'chirilgan input qayta tiklanmaydi va user formasidan olib tashlanadi.</p>
            </div>
            <div className="modal-footer center-footer">
              <button className="btn-cancel" onClick={() => setIsDeleteModalOpen(false)}>
                Yo'q, bekor qilish
              </button>
              <button className="btn-confirm-delete" onClick={handleConfirmDelete}>
                Ha, o'chirish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE REQUEST MODAL */}
      {isDeleteRequestModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content delete-modal">
            <div className="modal-body text-center">
              <FaExclamationTriangle className="delete-warning-icon" />
              <h3>Rostdan ham ushbu arizani o'chirmoqchimisiz?</h3>
              <p>O'chirilgan ariza ma'lumotlar bazasidan butunlay o'chib ketadi.</p>
            </div>
            <div className="modal-footer center-footer">
              <button className="btn-cancel" onClick={() => setIsDeleteRequestModalOpen(false)}>
                Yo'q, bekor qilish
              </button>
              <button className="btn-confirm-delete" onClick={handleConfirmDeleteRequest}>
                Ha, o'chirish
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminMain;