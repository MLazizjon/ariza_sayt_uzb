import React, { useState, useEffect, useRef } from 'react';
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
  FaEdit,
  FaVideo,
  FaStop,
  FaTrashAlt,
  FaCamera
} from 'react-icons/fa';
import { supabase } from '../../../supabase/supabase';
import './usermain.css';

const Usermain = () => {
  const [fields, setFields] = useState([]);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // KAMERA VA VIDEO YOZISH STATE'LARI
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [videoBlob, setVideoBlob] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [mimeType, setMimeType] = useState('video/webm'); // Avtomatik aniqlanadi

  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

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

  // --- KAMERANI OCHISH ---
  const startCamera = async () => {
    try {
      setIsCameraOpen(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Kameraga kirishda xatolik:", err);
      toast.error("Kameraga ruxsat berilmadi yoki kamera topilmadi!");
      setIsCameraOpen(false);
    }
  };

  // --- VIDEO YOZISHNI BOSHLASH ---
  const startRecording = () => {
    const stream = videoRef.current.srcObject;
    if (!stream) return;

    recordedChunksRef.current = [];

    // Brauzer qo'llab-quvvatlaydigan formatni aniqlash
    let options = {};
    if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
      options = { mimeType: 'video/webm;codecs=vp9' };
    } else if (MediaRecorder.isTypeSupported('video/mp4')) {
      options = { mimeType: 'video/mp4' };
    } else if (MediaRecorder.isTypeSupported('video/webm')) {
      options = { mimeType: 'video/webm' };
    }

    const selectedMime = options.mimeType || 'video/webm';
    setMimeType(selectedMime);

    const mediaRecorder = new MediaRecorder(stream, options);

    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: selectedMime });
      const previewUrl = URL.createObjectURL(blob);
      setVideoBlob(blob);
      setVideoPreview(previewUrl);

      // Kamerani yopish
      stream.getTracks().forEach(track => track.stop());
      setIsCameraOpen(false);
      setIsRecording(false);
    };

    mediaRecorder.start(1000); // Har 1 sekundda datani yig'ib boradi
    mediaRecorderRef.current = mediaRecorder;
    setIsRecording(true);
  };

  // --- VIDEO YOZISHNI TO'XTATISH ---
  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  // --- KAMERANI YOKI VIDEONI O'CHIRISH ---
  const handleRemoveVideo = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
    setIsRecording(false);
    setVideoBlob(null);
    setVideoPreview(null);
  };

  // --- FORMANI YUBORISH ---
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isRecording) {
      toast.warning("Iltimos, avval video yozishni to'xtating!");
      return;
    }

    if (!formData.lavozim || !(formData.telefon_raqam || formData.telefonRaqam)) {
      toast.error("Iltimos, asosiy maydonlarni (Lavozim va Telefon) to'ldiring!");
      return;
    }

    try {
      setSubmitting(true);
      let uploadedVideoUrl = '';

      // Yozib olingan videoni Supabase Storage'ga yuklash
      if (videoBlob) {
        const extension = mimeType.includes('mp4') ? 'mp4' : 'webm';
        const fileName = `${Date.now()}_camera_rec.${extension}`;
        const filePath = `user_videos/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('application-videos')
          .upload(filePath, videoBlob, { 
            contentType: mimeType,
            cacheControl: '3600',
            upsert: false 
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('application-videos')
          .getPublicUrl(filePath);

        uploadedVideoUrl = publicUrlData.publicUrl;
      }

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
        video_url: uploadedVideoUrl,
        extra_data: extraData,
        status: 'Kutilmoqda'
      };

      const { error: dbError } = await supabase
        .from('job_applications')
        .insert([newApplication]);

      if (dbError) throw dbError;

      toast.success("E'loningiz va videongiz muvaffaqiyatli joylandi!");

      // Formani tozalash
      const resetForm = {};
      fields.forEach(field => { resetForm[field.name] = ''; });
      setFormData(resetForm);
      setVideoBlob(null);
      setVideoPreview(null);

    } catch (error) {
      console.error("Yuborishda xatolik:", error.message);
      toast.error("Arizani joylashda xatolik yuz berdi: " + error.message);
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
      <div className="banner">
        <div className="banner-content">
          <h1>Restoran e'lonini joylashtirish</h1>
          <p>Kamera orqali video yozib oling va adminga yuboring.</p>
        </div>
        <div className="banner-image">
          <FaUtensils />
        </div>
      </div>

      <div className="form-card">
        <div className="section-header">
          <div className="icon-box">
            <FaBriefcase />
          </div>
          <div>
            <h2>Ish o'rni ma'lumotlari</h2>
            <p>Formani to'ldiring hamda video yozib oling</p>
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

          {/* KAMERA ORQALI VIDEO YOZISH BO'LIMI */}
          <div className="form-group full-width">
            <label><FaVideo /> Ish o'rni haqida video yozish:</label>
            
            {/* 1. Kamera ochilmagan va video ham yo'q */}
            {!isCameraOpen && !videoPreview && (
              <button 
                type="button" 
                className="btn-open-camera"
                onClick={startCamera}
              >
                <FaCamera /> Kamerani ochish va Videoga olish
              </button>
            )}

            {/* 2. Kamera ochiq holatda */}
            {isCameraOpen && (
              <div className="camera-box">
                <video ref={videoRef} autoPlay playsInline muted className="live-camera-feed" />
                <div className="camera-controls">
                  {!isRecording ? (
                    <button type="button" className="btn-start-rec" onClick={startRecording}>
                      <div className="rec-dot"></div> Yozishni boshlash
                    </button>
                  ) : (
                    <button type="button" className="btn-stop-rec" onClick={stopRecording}>
                      <FaStop /> Yozishni to'xtatish
                    </button>
                  )}
                  <button type="button" className="btn-cancel-cam" onClick={handleRemoveVideo}>
                    Bekor qilish
                  </button>
                </div>
              </div>
            )}

            {/* 3. Video yozib bo'lingandan keyingi holat */}
            {videoPreview && (
              <div className="recorded-video-box">
                <p className="success-text">✅ Video muvaffaqiyatli yozib olindi!</p>
                <video src={videoPreview} controls className="recorded-preview" />
                <button 
                  type="button" 
                  className="btn-remove-video"
                  onClick={handleRemoveVideo}
                >
                  <FaTrashAlt /> Videoni o'chirish / Qaytadan yozish
                </button>
              </div>
            )}
          </div>

          <button type="submit" className="submit-btn" disabled={submitting || isRecording}>
            {submitting ? (
              <>
                <FaSpinner className="spin" /> Video yuklanmoqda...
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