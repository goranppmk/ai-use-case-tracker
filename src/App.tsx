import AuthProvider from './auth/AuthProvider'
import AuthenticatedLayout from './components/AuthenticatedLayout'
import Layout from './components/Layout'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

export default function App() {
  const path = window.location.pathname
  const account = ['/login', '/register', '/account', '/manager', '/my-use-cases', '/dashboard'].includes(path)
  return (
    <AuthProvider>
      <Layout>
        {path === '/' ? <Home /> : account ? <AuthenticatedLayout path={path} /> : <NotFound />}
      </Layout>
    </AuthProvider>
  )
}
