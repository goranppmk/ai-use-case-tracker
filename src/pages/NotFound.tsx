export default function NotFound() {
  return (
    <>
      <div aria-hidden="true" className="mb-4 text-6xl font-bold text-link">404</div>
      <h1>Page not found</h1>
      <p>We couldn’t find that page. Check the address or return to the home page.</p>
      <a className="mt-6 inline-block" href="/">Return home</a>
    </>
  )
}
