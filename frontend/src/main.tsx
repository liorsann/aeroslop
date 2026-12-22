import { ChakraProvider, LocaleProvider } from '@chakra-ui/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { App } from './App';
import { CatalogProvider } from './catalogContext';
import './index.css';
import { store } from './store/store';
import { system } from './theme';
import { Toaster } from './ui/toaster';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <ChakraProvider value={system}>
        <LocaleProvider locale="he-IL">
          <CatalogProvider>
            <App />
          </CatalogProvider>
          <Toaster />
        </LocaleProvider>
      </ChakraProvider>
    </Provider>
  </StrictMode>,
);
