import { Routes, Route } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Home from './Home'
import Registration from './Registration'
import StudentList from './StudentList'
import MarksEntry from './MarksEntry'
import Settings from './Settings'
import Results from './Results'

export default function Dashboard({ session }) {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-6 py-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800 font-serif">
              ကြိုဆိုပါတယ်၊ {session.user.email}
            </h2>
            <div className="flex items-center space-x-4">
              <span className="inline-block w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold">
                {session.user.email[0].toUpperCase()}
              </span>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/registration" element={<Registration />} />
            <Route path="/admit-cards" element={<StudentList />} />
            <Route path="/marks" element={<MarksEntry />} />
            <Route path="/results" element={<Results />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}
