import { Component } from "react";
import { ErrorState } from "./index.jsx";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) console.error(error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorState
          title="Something unexpected happened"
          onRetry={() => this.setState({ hasError: false, error: null })}
        >
          Try the action again. If it keeps happening, refresh the page.
        </ErrorState>
      );
    }
    return this.props.children;
  }
}
