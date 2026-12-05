import React from 'react';
import { createBrowserRouter } from 'react-router';
import MainLayout from '../layout/MainLayout';
import Dashboard from '../pages/Dashboard/Dashboard';
import Transactions from '../pages/Transactions/Transactions';
import Deposit from '../pages/Deposit/Deposit';
import Settings from '../pages/Settings/Settings';
import Register from '../pages/Register/Register';
import Login from '../pages/Login/Login';
import PrivateRoute from './PrivateRoute';
import AdminRoute from './AdminRoute';
import AdminLayout from '../admin-page/layout/AdminLayout';
import AdminDashboard from '../admin-page/pages/AdminDashboard';
import ManageUsers from '../admin-page/pages/ManageUsers';
import ManageAccounts from '../admin-page/pages/ManageAccounts';
import WalletRegister from '../pages/WalletRegister/WalletRegister';
import ManageTransactions from '../admin-page/pages/ManageTransactions';
import DepositRecords from '../admin-page/pages/DepositRecords';
import ManageAgents from '../admin-page/pages/ManageAgents';
import BillPay from '../pages/BillPay/BillPay';


const router = createBrowserRouter([

  // Users routes
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <PrivateRoute>
          <Dashboard></Dashboard>
        </PrivateRoute>,
      },
      {
        path:'/transactions',
        element:<PrivateRoute>
          <Transactions></Transactions>
        </PrivateRoute>
      },
      {
        path:'/deposits',
        element:<PrivateRoute>
          <Deposit></Deposit>
        </PrivateRoute>
      },
      {
        path: '/bill-pay',
        element: (
          <PrivateRoute>
            <BillPay></BillPay>
          </PrivateRoute>
        )
      },
      {
        path:'/settings',
        element:<PrivateRoute>
          <Settings></Settings>
        </PrivateRoute>
      }
    ],
  },

  // Admin routes
      {
        path: '/admin',
        element:<AdminRoute>
          <AdminLayout></AdminLayout>
        </AdminRoute>,
          
        children: [
          {
            index: true,
            element:<AdminDashboard></AdminDashboard>
          },
          {
            path:'users',
            element:<ManageUsers></ManageUsers>
          },
          {
            path:'accounts',
            element:<ManageAccounts></ManageAccounts>
          },
          {
            path:'agents',
            element:<ManageAgents></ManageAgents>
          },
          {
            path:'transactions',
            element:<ManageTransactions></ManageTransactions>
          },
          {
            path:'deposits',
            element:<DepositRecords></DepositRecords>
          },
          
        ]
      },


  // Authentication routes
  {
    path:'/register',
    element:<Register></Register>
  },
  {
    path:'/login',
    element:<Login></Login>
  },
  {
    path:'/wallet-register',
    element:<WalletRegister></WalletRegister>
  }
  
]);

export default router;