import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
  FaBriefcase, 
  FaMoneyBillWave, 
  FaUserAlt, 
  FaCalendarAlt, 
  FaClock, 
  FaPhoneAlt, 
  FaPaperPlane,
  FaUtensils,
  FaSpinner,
  FaEdit
} from 'react-icons/fa';
import { supabase } from '../../../supabase/supabase'; // Supabase ulanish faylingiz yo'li
import './usermain.css';

const Usermain = () => {
  const [fields, setFields] = useState([]);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Supabase'dan Admin qo'shgan barcha inputlarni yuklab olish
  useEffect(() => {
    fetchFormFields();
  }, []);

  const fetchFormFields = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('form_fields')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;

      if (data) {
        setFields(data);
        // Barcha inputlar uchun boshlang'ich bo'sh qiymatlarni o'rnatish
        const initialForm = {};
        data.forEach(field => { initialForm[field.name] = ''; });
        setFormData(initialForm);
      }
    } catch (error) {
      console.error("Inputlarni yuklashda xatolik:", error.message);
      toast.error("Forma maydonlarini yuklab bo'lmadi");
    } finally {
      setLoading(false);
    }
  };

  // Har bir inputga mos ikonkani aniqlash
  const getIconForField = (name) => {
    switch (name) {
      case 'lavozim': return <FaBriefcase className="input-icon" />;
      case 'oylik_maosh':
      case 'oylikMaosh': return <FaMoneyBillWave className="input-icon" />;
      case 'yosh': return <FaUserAlt className="input-icon" />;
      case 'ish_kunlari':
      case 'ishKunlari': return <FaCalendarAlt className="input-icon" />;
      case 'ish_vaqti':
      case 'ishVaqti': return <FaClock className="input-icon" />;
      case 'telefon_raqam':
      case 'telefonRaqam': return <FaPhoneAlt className="input-icon" />;
      default: return <FaEdit className="input-icon" />;
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Asosiy maydonlar to'ldirilganini tekshirish
    if (!formData.lavozim || !(formData.telefon_raqam || formData.telefonRaqam)) {
      toast.error("Iltimos, asosiy maydonlarni (Lavozim va Telefon) to'ldiring!");
      return;
    }

    try {
      setSubmitting(true);

      const { 
        lavozim, 
        oylik_maosh, oylikMaosh, 
        yosh, 
        ish_kunlari, ishKunlari, 
        ish_vaqti, ishVaqti, 
        imkoniyatlar, 
        talablar, 
        telefon_raqam, telefonRaqam, 
        ...extraData 
      } = formData;

      const newApplication = {
        lavozim: lavozim || '',
        oylik_maosh: oylik_maosh || oylikMaosh || '',
        yosh: yosh || '',
        ish_kunlari: ish_kunlari || ishKunlari || '',
        ish_vaqti: ish_vaqti || ishVaqti || '',
        imkoniyatlar: imkoniyatlar || '',
        talablar: talablar || '',
        telefon_raqam: telefon_raqam || telefonRaqam || '',
        extra_data: extraData, // Admin qo'shgan yangi qo'shimcha inputlar shu yerga tushadi
        status: 'Kutilmoqda'
      };

      const { error } = await supabase
        .from('job_applications')
        .insert([newApplication]);

      if (error) throw error;

      toast.success("E'loningiz adminga muvaffaqiyatli yuborildi!");

      // Formani qayta tozalash
      const resetForm = {};
      fields.forEach(field => { resetForm[field.name] = ''; });
      setFormData(resetForm);

    } catch (error) {
      console.error("Yuborishda xatolik:", error.message);
      toast.error("Arizani yuborishda xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <FaSpinner className="spin" />
        <p>Forma yuklanmoqda...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      {/* Yuqori Banner */}
      <div className="banner">
        <div className="banner-content">
          <h1>Restoran e'lonini joylashtirish</h1>
          <p>Restorandagi bo'sh ish o'rni ma'lumotlarini to'ldiring va adminga yuboring.</p>
        </div>
        <div className="banner-image">
          <FaUtensils />
        </div>
      </div>

      {/* Asosiy Forma */}
      <div className="form-card">
        <div className="section-header">
          <div className="icon-box">
            <FaBriefcase />
          </div>
          <div>
            <h2>Ish o'rni ma'lumotlari</h2>
            <p>Barcha maydonlarni aniq to'ldiring</p>
          </div>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          {fields.map((field) => {
            const isFullWidth = 
              field.type === 'textarea' || 
              field.name === 'ish_vaqti' || 
              field.name === 'ishVaqti' || 
              field.name === 'telefon_raqam' || 
              field.name === 'telefonRaqam';
            
            return (
              <div 
                key={field.id} 
                className={`form-group ${isFullWidth ? 'full-width' : ''}`}
              >
                <label>{field.label}:</label>
                
                {field.type === 'textarea' ? (
                  <textarea
                    className="form-textarea"
                    name={field.name}
                    placeholder={field.placeholder}
                    value={formData[field.name] || ''}
                    onChange={handleChange}
                  />
                ) : (
                  <div className="input-wrapper">
                    {getIconForField(field.name)}
                    <input
                      type={field.type || 'text'}
                      className="form-input"
                      name={field.name}
                      placeholder={field.placeholder}
                      value={formData[field.name] || ''}
                      onChange={handleChange}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {/* Yuborish tugmasi */}
          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? (
              <>
                <FaSpinner className="spin" /> Yuborilmoqda...
              </>
            ) : (
              <>
                <FaPaperPlane /> E'lonni yuborish
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Usermain;