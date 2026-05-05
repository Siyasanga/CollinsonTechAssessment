import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ApolloWrapper } from './lib/apollo';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ApolloWrapper>
      <App />
    </ApolloWrapper>
  </React.StrictMode>
);
