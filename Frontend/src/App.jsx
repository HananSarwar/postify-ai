import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Provider } from 'react-redux'
import { GoogleOAuthProvider } from '@react-oauth/google'
import store from './redux/store'
import { setupTokenRefresh } from './services/authService'
import Landing from './pages/Landing/Landing'
import FeatureDetail from './pages/Landing/FeatureDetail'
import Auth from './pages/Auth/Auth'
import ForgotPassword from './pages/Auth/ForgotPassword'
import ResetPassword from './pages/Auth/ResetPassword'
import Dashboard from './pages/Dashboard/Dashboard'
import Connected from './pages/Connected/Connected'
import AIContent from './pages/AIContent/AIContent'
import AIRouter from './pages/AIRouter/AIRouter'
import BrandKit from './pages/BrandKit/BrandKit'
import Settings from './pages/Settings/Settings'
import Admin from './pages/Admin/Admin'
import PrivateRoute from './components/common/PrivateRoute'
import ComingSoon from './pages/ComingSoon/ComingSoon'

// Sidebar pages that are not built yet: they open a "coming soon" page instead of the landing page
const comingSoon = [
  { path: '/design-editor', title: 'Design Editor', module: 'Module 7.4 FE-5', about: 'Edit AI designs and generate images for your posts.' },
  { path: '/schedule', title: 'Schedule', module: 'Module 7.10', about: 'Plan posts on a content calendar and publish them at the best time.' },
  { path: '/analytics', title: 'Analytics', module: 'Modules 7.8 and 7.9', about: 'See likes, reach and engagement for every post, and predicted performance before publishing.' },
  { path: '/team', title: 'Team', module: 'Module 7.11 FE-5', about: 'Invite team members and approve posts before they go live.' },
  { path: '/trends', title: 'Trends', module: 'Planned', about: 'Discover trending topics and hashtags for your industry.' },
]

setupTokenRefresh(store)

function App() {
  return (
    <Provider store={store}>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ''}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/features/:slug" element={<FeatureDetail />} />
            <Route path="/login" element={<Auth mode="login" />} />
            <Route path="/signup" element={<Auth mode="signup" />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/connected" element={<PrivateRoute><Connected /></PrivateRoute>} />
            <Route path="/ai-content" element={<PrivateRoute><AIContent /></PrivateRoute>} />
            <Route path="/ai-router" element={<PrivateRoute roles={['admin']}><AIRouter /></PrivateRoute>} />
            <Route path="/brand-kit" element={<PrivateRoute><BrandKit /></PrivateRoute>} />
            <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute roles={['admin']}><Admin /></PrivateRoute>} />
            {comingSoon.map((page) => (
              <Route key={page.path} path={page.path} element={<PrivateRoute><ComingSoon {...page} /></PrivateRoute>} />
            ))}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
      </GoogleOAuthProvider>
    </Provider>
  )
}

export default App
