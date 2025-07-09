import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AuthLayout from "./layouts/AuthLayout";
import PublicLayout from "./layouts/PublicLayout";
import Auth from "./pages/Auth";
import Reset from "./pages/Reset";
import Dashboard from "./pages/Dashboard";
import DashboardDemo from "./pages/DashboardDemo";

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/demo" element={<DashboardDemo />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/reset" element={<Reset />} />
          <Route path="/auth" element={<Auth />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
