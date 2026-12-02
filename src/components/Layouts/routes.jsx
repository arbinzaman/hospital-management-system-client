import { createBrowserRouter } from "react-router-dom";
import Login from "../Pages/Login/Login";
import Register from "../Pages/Register/Register";
import ErrorPage from "./ErrorPage";
import Main from "./DashBoardLayouts/Main";
import DashBoard from "../Pages/Dashboard/DashBoradHome/DashBoard";
import DashBoardLayouts from "../Layouts/DashBoardLayouts/DashBoardLayouts";
import AllPatients from "../Pages/Dashboard/Patients/AllPatients";
import Doctors from "../Pages/Dashboard/Doctors/Doctors";
import PrivateRoute from "../PrivateRoutes/PrivateRoutes";
import AddAPatient from "../Pages/Dashboard/Patients/AddAPatient";
import UserProfile from "../Pages/Dashboard/Users/UserProfie/UserProfile";
import AllUser from "../Pages/Dashboard/Users/AllUser/AllUser";
import Appointment from "../Pages/Dashboard/Appointment/Appointment";
import MyAppointments from "../Pages/Dashboard/Doctors/MyAppointments";
import UpdatePassword from "../Pages/Dashboard/Users/UserProfie/UpdatePassword";
import UpdatePresciption from "../Pages/Dashboard/Presciption/UpdatePresciption";
import AllApointments from "../Pages/Dashboard/Appointment/AllApointments";
import CreateInvoice from "../Pages/Dashboard/Invoice/CreateInvoice";
import AllInvoice from "../Pages/Dashboard/Invoice/AllInvoice";
import NewPatientProfile from "../Pages/Dashboard/PatientProfile/NewPatientProfile";
import AllCategories from "../Pages/Dashboard/Categories/AllCategories";
import InvoicePage from "../Pages/Dashboard/Invoice/InvoicePage";
import CreateInvoiceCategory from "../Pages/Dashboard/Categories/CreateInvoiceCatagory";
import AllTest from "../Pages/Dashboard/Test/AllTest";
import UpdateTest from "../Pages/Dashboard/Test/UpdateTest";
import TestDetails from "../Pages/Dashboard/Test/TestDetails";
import AllExpense from "../Pages/Dashboard/Expense/AllExpense";
import CreateExpense from "../Pages/Dashboard/Expense/CreateExpense";
import ExpenseDetails from "../Pages/Dashboard/Expense/ExpenseDetails";
import UpdateExpense from "../Pages/Dashboard/Expense/UpdateExpense";
import AllExpenseCategories from "../Pages/Dashboard/Expense/Categories/AllExpenseCategories";
import CreateExpCat from "../Pages/Dashboard/Expense/Categories/CreateExpCat";
import ExpCatDetails from "../Pages/Dashboard/Expense/Categories/ExpCatDetails";
import UpdateExpCat from "../Pages/Dashboard/Expense/Categories/UpdateExpCat";
import AllBed from "../Pages/Dashboard/Bed/AllBed";
import CreateBed from "../Pages/Dashboard/Bed/CreateBed";
import AdmitPatient from "../Pages/Dashboard/Bed/AdmitPatient";
import AllBedCategories from "../Pages/Dashboard/Bed/Category/AllBedCategories";
import CreateBedCategory from "../Pages/Dashboard/Bed/Category/CreateBedCategory";
import UpdateBedCategory from "../Pages/Dashboard/Bed/Category/UpdateBedCategory";
import BedDetails from "../Pages/Dashboard/Bed/BedDetails";
import UpdateBed from "../Pages/Dashboard/Bed/UpdateBed";
import CategoryDetails from "../Pages/Dashboard/Categories/CategoryDetails";
import UpdateCategory from "../Pages/Dashboard/Categories/UpdateCategory";
import CreateSubCategory from "../Pages/Dashboard/Categories/Subcategories/CreateSubCategory";
import SubCatDetails from "../Pages/Dashboard/Categories/Subcategories/SubCatDetails";
import CreateTestName from "../Pages/Dashboard/Categories/Subcategories/TestName/CreateTestName";
import UpdateSubCat from "../Pages/Dashboard/Categories/Subcategories/UpdateSubCat";
import UpdateTestName from "../Pages/Dashboard/Categories/Subcategories/TestName/UpdateTestName";
import AllPc from "../Pages/Dashboard/PC/AllPc";
import PcDetails from "../Pages/Dashboard/PC/PcDetails";
import RegisterPc from "../Pages/Dashboard/PC/RegisterPc";
import UpdatePc from "../Pages/Dashboard/PC/UpdatePc";
import PCInvoice from "../Pages/Dashboard/PC/PCInvoice";

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <PrivateRoute>
        <DashBoardLayouts />
      </PrivateRoute>
    ),
    children: [
      { path: "/", element: <DashBoard /> },
      { path: "/patients", element: <AllPatients /> },
      { path: "/doctors", element: <Doctors /> },
      { path: "/signup", element: <Register /> },
      { path: "/addapatient", element: <AddAPatient /> },
      { path: "/user/profile", element: <UserProfile /> },
      { path: "/alluser", element: <AllUser /> },
      { path: "/appointment", element: <AllApointments /> },
      { path: "/appointment/:id", element: <Appointment /> },
      { path: "/myappointment", element: <MyAppointments /> },
      { path: "/updatepresciption/:id", element: <UpdatePresciption /> },
      { path: "/createinvoice/:patientId", element: <CreateInvoice /> },
      { path: "/payment/invoice/createinvoice", element: <CreateInvoice /> },
      { path: "/allinvoice", element: <AllInvoice /> },
      { path: "/payment/invoice/:invoiceId", element: <InvoicePage /> },
      { path: "/categories", element: <AllCategories /> },
      { path: "/category/new", element: <CreateInvoiceCategory /> },
      { path: "/category/:categoryId", element: <CategoryDetails /> },
      { path: "/category/update/:categoryId", element: <UpdateCategory /> },
      { path: "/subCategory/new/:categoryId", element: <CreateSubCategory /> },
      { path: "/subCategory/:categoryId", element: <SubCatDetails /> },
      { path: "/subCategory/update/:categoryId", element: <UpdateSubCat /> },
      { path: "/testName/new/:categoryId", element: <CreateTestName /> },
      { path: "/testName/update/:categoryId", element: <UpdateTestName /> },
      { path: "/tests", element: <AllTest /> },
      { path: "/test/:testId", element: <UpdateTest /> },
      { path: "/testDetails/:testId", element: <TestDetails /> },
      { path: "/expense/all", element: <AllExpense /> },
      { path: "/expense/new", element: <CreateExpense /> },
      { path: "/expense/category/all", element: <AllExpenseCategories /> },
      { path: "/expense/category/new", element: <CreateExpCat /> },
      { path: "/expense/category/update/:categoryId", element: <UpdateExpCat /> },
      { path: "/expense/category/:categoryId", element: <ExpCatDetails /> },
      { path: "/expense/update/:expenseId", element: <UpdateExpense /> },
      { path: "/expense/:expenseId", element: <ExpenseDetails /> },
      { path: "/bed/new", element: <CreateBed /> },
      { path: "/admit/:patientId", element: <AdmitPatient /> },
      { path: "/beds", element: <AllBed /> },
      { path: "/beds/category", element: <AllBedCategories /> },
      { path: "/bed/createbedcategory", element: <CreateBedCategory /> },
      { path: "/bed/updatecategory/:id", element: <UpdateBedCategory /> },
      { path: "/bed/details/:id", element: <BedDetails /> },
      { path: "/bed/update/:id", element: <UpdateBed /> },
      { path: "/user/updatepassword", element: <UpdatePassword /> },
      { path: "/pc/invoice/:invoiceId", element: <PCInvoice /> },
      { path: "/pc", element: <AllPc /> },
      { path: "/pc/new", element: <RegisterPc /> },
      { path: "/pc/update/:id", element: <UpdatePc /> },
      { path: "/pc/details/:id", element: <PcDetails /> },
      { path: "/*", element: <ErrorPage /> },
    ],
  },
  {
    path: "/user",
    element: <Main />,
    children: [{ path: "/user/login", element: <Login /> }],
  },
  {
    path: "/patient",
    element: <Main />,
    children: [
      { path: "/patient/newpatientprofile/:id", element: <NewPatientProfile /> },
    ],
  },
  {
    path: "/qr",
    element: <Main />,
    children: [
      { path: "/qr/newpatientprofile/:id", element: <NewPatientProfile qr /> },
      { path: "/qr/payment/invoice/:invoiceId", element: <InvoicePage qr /> },
    ],
  },
]);

export default router;
