import { Routes, Route } from 'react-router'
import { Toaster } from "@/components/ui/sonner"
import Login from "./pages/Login"
import NotFound from "./pages/NotFound"
import Dashboard from "./pages/Dashboard"
import Projects from "./pages/Projects"
import Tasks from "./pages/Tasks"
import Notes from "./pages/Notes"
import Inspiration from "./pages/Inspiration"
import Focus from "./pages/Focus"
import AppLayout from "./components/AppLayout"

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/inspiration" element={<Inspiration />} />
          <Route path="/focus" element={<Focus />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster position="bottom-right" theme="dark" />
    </>
  )
}
