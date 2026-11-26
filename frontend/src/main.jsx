import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import {BankContextProvider} from './context/BankContext/BankContextProvider.jsx'
import router from './routes/Router.jsx'
import { RouterProvider } from 'react-router'
import AuthProvider from './context/AuthProvider.jsx'


createRoot(document.getElementById('root')).render(
  <StrictMode>
     
     <AuthProvider>
       <BankContextProvider>
       <RouterProvider router={router}></RouterProvider>
      </BankContextProvider>
     </AuthProvider>
    
  </StrictMode>
);
