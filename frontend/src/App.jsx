import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';
import AppRoutes from './routes/AppRoutes';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer 
          position="bottom-right" 
          theme="dark" 
          toastClassName={() => 
            "relative flex p-4 min-h-10 rounded-xl justify-between overflow-hidden cursor-pointer bg-[#18181b]/95 backdrop-blur-md border border-white/10 text-white shadow-[0_0_30px_rgba(0,0,0,0.5)] mb-3"
          }
          bodyClassName={() => "flex text-sm font-medium text-white/90 p-0 block w-full"}
        />
      </BrowserRouter>
    </Provider>
  );
}

export default App;
