/**
 * PageTransition - Wraps page content with smooth fade-up animations
 * @param {ReactNode} children - Page content
 */
export default function PageTransition({ children }) {
  return (
    <div className="page-enter">
      {children}
    </div>
  );
}
