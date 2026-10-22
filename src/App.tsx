import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import IntervalTraining from './pages/IntervalTraining'
import NoteIdentification from './pages/NoteIdentification'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="intervals" element={<IntervalTraining />} />
        <Route path="notes" element={<NoteIdentification />} />
      </Route>
    </Routes>
  )
}
