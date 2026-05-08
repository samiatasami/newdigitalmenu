import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Admin from './pages/Admin';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation Bar */}
        <nav className="bg-white border-b p-4 flex justify-center gap-8 font-medium shadow-sm">
          <Link to="/" className="text-gray-600 hover:text-orange-600 transition">
            View Menu
          </Link>
          <Link to="/admin" className="text-gray-600 hover:text-orange-600 transition">
            Admin Panel
          </Link>
        </nav>

        {/* Page Container */}
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;