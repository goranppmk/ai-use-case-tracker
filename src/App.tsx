import Layout from './components/Layout'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Layout>
      {window.location.pathname === '/' ? <Home /> : <NotFound />}
    </Layout>
  )
}
