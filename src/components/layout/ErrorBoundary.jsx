import { Component } from "react";

// If a page breaks while it is being drawn, the header and footer stay and the visitor gets a way on,
// instead of a blank screen. Opening another page clears the message.
export default class ErrorBoundary extends Component {
  state = { failedAt: null };

  static getDerivedStateFromError() { return { failedAt: "" }; }

  static getDerivedStateFromProps({ pathname }, { failedAt }) {
    if (failedAt === "") return { failedAt: pathname };
    return failedAt !== null && failedAt !== pathname ? { failedAt: null } : null;
  }

  render() {
    if (this.state.failedAt === null) return this.props.children;
    return (
      <section className="page-hero container" role="alert">
        <h1>This page didn&apos;t load</h1>
        <p className="lead">Something went wrong on this page. Reloading usually fixes it.</p>
        <p style={{ marginTop: 32 }}><button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload the page</button></p>
      </section>
    );
  }
}
