import { Component } from 'react';
import ErrorPage from '../pages/ErrorPage';

function isNetworkOrChunkError(error) {
  const msg = String(error?.message || '').toLowerCase();
  return (
    error?.name === 'ChunkLoadError' ||
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('loading chunk') ||
    msg.includes('networkerror')
  );
}

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const type = isNetworkOrChunkError(this.state.error) ? 'network' : '500';
      return <ErrorPage type={type} onRetry={this.handleReset} standalone />;
    }

    return this.props.children;
  }
}
