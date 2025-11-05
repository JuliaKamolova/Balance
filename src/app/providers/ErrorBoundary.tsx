import React, { Component, ErrorInfo, ReactNode } from 'react';
interface Props { children: ReactNode; }
interface State { hasError: boolean; error: Error | null; }

class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };
  static getDerivedStateFromError(error: Error): State { return { hasError: true, error }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('Ошибка в компоненте:', error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col justify-center items-center min-h-screen p-5">
          <h1 className="text-red-600 mb-4">Произошла ошибка</h1>
          <p className="text-gray-500 mb-4">{this.state.error?.message || 'Неизвестная ошибка'}</p>
          <button onClick={() => window.location.reload()} className="px-5 py-2.5 bg-blue-600 text-white rounded-md hover:bg-blue-700">
            Перезагрузить страницу
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
