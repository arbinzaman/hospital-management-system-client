import { RouterProvider } from "react-router-dom";
import { Slide, ToastContainer } from "react-toastify";
import router from "./components/Layouts/routes";
import { AuthProvider } from "./context/AuthContext";
import "react-toastify/dist/ReactToastify.css";

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <RouterProvider router={router} />
        <ToastContainer
          position="bottom-right"
          autoClose={2500}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="light"
          transition={Slide}
        />
      </div>
    </AuthProvider>
  );
}

export default App;
