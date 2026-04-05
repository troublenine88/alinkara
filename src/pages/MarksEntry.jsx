import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Save, AlertCircle, CheckCircle, Loader2, BookMarked } from 'lucide-react'
import { toMyanmarNumber } from '../utils/toMyanmarNumber'

export default function MarksEntry() {
  const [students, setStudents] = useState([])
  const [marksData, setMarksData] = useState({})
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    fetchStudents()
  }, [])

  async function fetchStudents() {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('registrations')
        .select('*')
        .order('id_no', { ascending: true })

      if (data) {
        setStudents(data)
        const initialMarks = {}
        data.forEach(s => {
          initialMarks[s.id] = {
            mahawa: s.marks_mahawa || 0,
            anguttara: s.marks_anguttara || 0,
            dhammapada: s.marks_dhammapada || 0
          }
        })
        setMarksData(initialMarks)
      }
    } catch (error) {
      console.error("Error fetching students:", error)
      setMessage({ type: 'error', text: 'ကျောင်းသားစာရင်း ဆွဲယူရာတွင် အမှားအယွင်းရှိပါသည်။' })
    } finally {
      setLoading(false)
    }
  }

  const handleMarkChange = (studentId, subject, value) => {
    const val = value === '' ? 0 : parseInt(value) || 0 // Ensure default to 0
    setMarksData(prevData => ({
      ...prevData,
      [studentId]: { ...prevData[studentId], [subject]: val }
    }))
  }

  const handleSave = async (studentId) => {
    setSavingId(studentId)
    setMessage(null)

    try {
      const sMarks = marksData[studentId] || { mahawa: 0, anguttara: 0, dhammapada: 0 }
      const total = (parseInt(sMarks.mahawa) || 0) + (parseInt(sMarks.anguttara) || 0) + (parseInt(sMarks.dhammapada) || 0)
      const average = Math.round(total / 3)

      const { error } = await supabase
        .from('registrations')
        .update({ 
          marks_mahawa: parseInt(sMarks.mahawa) || 0,
          marks_anguttara: parseInt(sMarks.anguttara) || 0,
          marks_dhammapada: parseInt(sMarks.dhammapada) || 0,
          total_marks: total,
          marks: average
        })
        .eq('id', studentId)

      if (error) {
        throw error
      } else {
        setMessage({ type: 'success', text: 'ရမှတ်များ သိမ်းဆည်းပြီးပါပြီ။' })
        setTimeout(() => setMessage(null), 3000)
        fetchStudents() // Refresh
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'သိမ်းဆည်းရာတွင် အမှားအယွင်းရှိပါသည်: ' + err.message })
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="space-y-6 pb-20 font-serif">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <BookMarked className="w-8 h-8 text-primary-600" />
          <h1 className="text-2xl font-bold text-gray-900">ဘာသာရပ်အလိုက် ရမှတ်ထည့်သွင်းခြင်း</h1>
        </div>
        {message && (
          <div className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-bold animate-in fade-in zoom-in ${
            message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            <CheckCircle className="w-4 h-4" />
            <span>{message.text}</span>
          </div>
        )}
      </div>

      <div className="bg-white shadow-2xl rounded-3xl overflow-hidden border border-gray-100">
        {loading ? (
          <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary-500" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50/50">
                <tr className="text-[11px] font-black text-gray-400 uppercase tracking-widest text-center">
                  <th className="px-6 py-4 text-left">ခုံနံပါတ်</th>
                  <th className="px-6 py-4 text-left">အမည်</th>
                  <th className="px-4 py-4">မဟာဝါ</th>
                  <th className="px-4 py-4">အင်္ဂုတ္တိုရ်</th>
                  <th className="px-4 py-4">ဓမ္မပဒ</th>
                  <th className="px-4 py-4">စုစုပေါင်း</th>
                  <th className="px-6 py-4 text-right">လုပ်ဆောင်ချက်</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-primary-50/20 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-xs font-black text-primary-600">{s.id_no}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-base font-bold text-gray-900">{s.student_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-base font-bold text-gray-900">{s.student_name}</div>
                    </td>
                    <td className="px-4 py-4">
                      <input
                        type="number"
                        className="w-20 mx-auto block px-3 py-2 border border-gray-200 rounded-xl text-center font-bold focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                        value={marksData[s.id]?.mahawa || ''}
                        onChange={(e) => handleMarkChange(s.id, 'mahawa', e.target.value)}
                      />
                    </td>
                    <td className="px-4 py-4">
                      <input
                        type="number"
                        className="w-20 mx-auto block px-3 py-2 border border-gray-200 rounded-xl text-center font-bold focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                        value={marksData[s.id]?.anguttara}
                        onChange={(e) => handleMarkChange(s.id, 'anguttara', e.target.value)}
                      />
                    </td>
                    <td className="px-4 py-4">
                      <input
                        type="number"
                        className="w-20 mx-auto block px-3 py-2 border border-gray-200 rounded-xl text-center font-bold focus:ring-primary-500 focus:border-primary-500 shadow-sm"
                        value={marksData[s.id]?.dhammapada}
                        onChange={(e) => handleMarkChange(s.id, 'dhammapada', e.target.value)}
                      />
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="text-lg font-black text-gray-700">
                        {toMyanmarNumber((parseInt(marksData[s.id]?.mahawa) || 0) + (parseInt(marksData[s.id]?.anguttara) || 0) + (parseInt(marksData[s.id]?.dhammapada) || 0))}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleSave(s.id)}
                        disabled={savingId === s.id}
                        className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-xl font-bold shadow-md hover:bg-primary-700 transition-all disabled:opacity-50"
                      >
                        {savingId === s.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        သိမ်းမည်
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
