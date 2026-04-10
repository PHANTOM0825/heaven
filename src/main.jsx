import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Error boundary to catch and display React errors instead of blank screen
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error('React Error Boundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '40px',
          fontFamily: 'Inter, system-ui, sans-serif',
          maxWidth: '600px',
          margin: '40px auto',
        }}>
          <h1 style={{ color: '#EF4444', fontSize: '24px' }}>⚠️ Something went wrong</h1>
          <p style={{ color: '#64748b', marginTop: '8px' }}>The app crashed with the following error:</p>
          <pre style={{
            background: '#1e293b',
            color: '#f1f5f9',
            padding: '16px',
            borderRadius: '12px',
            marginTop: '16px',
            overflow: 'auto',
            fontSize: '13px',
            lineHeight: '1.6',
          }}>
            {this.state.error?.toString()}
            {'\n\n'}
            {this.state.errorInfo?.componentStack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootEl = document.getElementById('root');

// Add a visible loading indicator so we know the script is running
rootEl.innerHTML = '<p style="text-align:center;padding:40px;font-family:system-ui;color:#64748b;">Loading Mental Wellness Tracker…</p>';

try {
  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
} catch (err) {
  rootEl.innerHTML = `
    <div style="padding:40px;font-family:system-ui;max-width:600px;margin:40px auto;">
      <h1 style="color:#EF4444">⚠️ Failed to render</h1>
      <pre style="background:#1e293b;color:#f1f5f9;padding:16px;border-radius:12px;margin-top:16px;overflow:auto;font-size:13px;">${err?.toString()}\n${err?.stack}</pre>
    </div>
  `;
}
