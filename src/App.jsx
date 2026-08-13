import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';
import './style/StyleComponent';

// Admin va User sahifalarini import qilamiz
import Adminmain from './pages/admin/adminmain/Adminmain';
import Usermain from './pages/user/usermain/Usermain';

function App() {
  // const location = useLocation();

  // Agar joriy yo'l '/admin' bilan boshlansa, bu Admin panel hisoblanadi
  // const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="App">
      <ToastContainer />
      
      {/* Foydalanuvchi panelida Header ko'rinadi, Admin panelda esa yo'q */}
      {/* {!isAdminRoute && <Header />} */}

      <Routes>
        {/* User yo'li */}
        <Route path="/" element={<Usermain />} />

        {/* Admin yo'li */}
        <Route path="/admin/*" element={<Adminmain />} />
      </Routes>

      {/* Foydalanuvchi panelida Footer ko'rinadi, Admin panelda esa yo'q */}
      {/* {!isAdminRoute && <Footer />} */}
    </div>
  );
}

export default App;