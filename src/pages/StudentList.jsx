import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Search, Printer, Edit, Trash2, Loader2, Filter, X, CheckCircle, CreditCard, AlertCircle, Save, Eye, Phone, MapPin, Calendar, User, BookOpen, ExternalLink } from 'lucide-react'
import AdmitCard from '../components/AdmitCard'
import { toMyanmarNumber } from '../utils'

export default function StudentList() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [viewingStudent, setViewingStudent] = useState(null)
  const [editingStudent, setEditingStudent] = useState(null)
  
  const [filters, setFilters] = useState({
    level: '',
    type: '',
    monastery: '',
    city: ''
  })

  useEffect(() => {
    fetchStudents()
  }, [])

  async function fetchStudents() {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('registrations')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setStudents(data || [])
    } catch (error) {
      console.error("Student fetch error:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (id, field, value) => {
    try {
      const { error } = await supabase
        .from('registrations')
        .update({ [field]: value })
        .eq('id', id)
      
      if (error) throw error
      setStudents(students.map(s => s.id === id ? { ...s, [field]: value } : s))
      if (viewingStudent && viewingStudent.id === id) {
        setViewingStudent({ ...viewingStudent, [field]: value })
      }
    } catch (err) {
      alert(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('ဤကျောင်းသားကို စာရင်းမှ ဖျက်သိမ်းရန် သေချာပါသလား?')) {
      const { error } = await supabase.from('registrations').delete().eq('id', id)
      if (!error) {
        setStudents(students.filter(s => s.id !== id))
      }
    }
  }

  const handleEditSave = async (e) => {
    e.preventDefault()
    try {
      const { error } = await supabase
        .from('registrations')
        .update(editingStudent)
        .eq('id', editingStudent.id)
      
      if (error) throw error
      setStudents(students.map(s => s.id === editingStudent.id ? editingStudent : s))
      setEditingStudent(null)
    } catch (err) {
      alert(err.message)
    }
  }

  const filteredStudents = students.filter(s => {
    const nameMatch = (s.student_name || '').toLowerCase().includes(searchTerm.toLowerCase())
    const nrcMatch = (s.nrc_number || '').toLowerCase().includes(searchTerm.toLowerCase())
    const levelMatch = filters.level ? s.exam_id === filters.level : true
    const typeMatch = filters.type ? s.student_type === filters.type : true
    const monasteryMatch = filters.monastery ? (s.address || '').includes(filters.monastery) : true
    const cityMatch = filters.city ? (s.address || '').includes(filters.city) : true
    return (nameMatch || nrcMatch) && levelMatch && typeMatch && monasteryMatch && cityMatch
  })

  const uniqueMonasteries = [...new Set(students.map(s => s.address?.split('၊')[0]?.trim()))].filter(Boolean)
  const uniqueCities = [...new Set(students.map(s => s.address?.split('၊')[1]?.trim()))].filter(Boolean)

  if (selectedStudent) {
    return (
      <div className="w-full px-4 animate-in fade-in duration-300 font-serif">
        <button onClick={() => setSelectedStudent(null)} className="mb-6 text-primary-600 hover:text-primary-700 font-bold flex items-center bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
          ← ရှေ့စာမျက်နှာသို့
        </button>
        <AdmitCard student={selectedStudent} />
      </div>
    )
  }

  return (
    <div className="w-full px-2 md:px-4 space-y-6 font-serif">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">ကျောင်းသားစာရင်း ({toMyanmarNumber(students.length)})</h1>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full lg:w-80 pl-9 pr-3 py-2.5 border border-gray-200 rounded-2xl leading-5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm transition-all"
            placeholder="အမည် သို့မဟုတ် မှတ်ပုံတင်ဖြင့် ရှာဖွေရန်..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
        <div className="space-y-1.5">
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">အဆင့်</label>
          <select className="w-full rounded-xl border-gray-200 text-sm font-bold bg-gray-50/50" value={filters.level} onChange={(e) => setFilters({...filters, level: e.target.value})}>
            <option value="">အားလုံး</option>
            <option value="ပထမဆင့်">ပထမဆင့်</option><option value="ဒုတိယဆင့်">ဒုတိယဆင့်</option><option value="တတိယဆင့်">တတိယဆင့်</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">အမျိုးအစား</label>
          <select className="w-full rounded-xl border-gray-200 text-sm font-bold bg-gray-50/50" value={filters.type} onChange={(e) => setFilters({...filters, type: e.target.value})}>
            <option value="">အားလုံး</option>
            <option value="ရဟန်း">ရဟန်း</option><option value="သာမဏေ">သာမဏေ</option><option value="သီလရှင်">သီလရှင်</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">ကျောင်းတိုက်</label>
          <select className="w-full rounded-xl border-gray-200 text-sm font-bold bg-gray-50/50" value={filters.monastery} onChange={(e) => setFilters({...filters, monastery: e.target.value})}>
            <option value="">အားလုံး</option>
            {uniqueMonasteries.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">မြို့</label>
          <select className="w-full rounded-xl border-gray-200 text-sm font-bold bg-gray-50/50" value={filters.city} onChange={(e) => setFilters({...filters, city: e.target.value})}>
            <option value="">အားလုံး</option>
            {uniqueCities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button onClick={() => setFilters({level:'',type:'',monastery:'',city:''})} className="w-full flex items-center justify-center px-4 py-2.5 text-sm font-black text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all">
          <X className="w-4 h-4 mr-2" /> Filter ပယ်ဖျက်ရန်
        </button>
      </div>

      <div className="bg-white shadow-2xl rounded-[2.5rem] overflow-hidden border border-gray-50">
        {loading ? (
          <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary-500" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full divide-y divide-gray-100">
              <thead className="bg-gray-50/50 text-[11px] font-black text-gray-400 uppercase tracking-[0.1em]">
                <tr>
                  <th className="px-8 py-5 text-left">အမည် / အမျိုးအစား</th>
                  <th className="px-8 py-5 text-left">အဆင့် / အခြေအနေ</th>
                  <th className="px-8 py-5 text-left">ကျောင်းတိုက် / မြို့</th>
                  <th className="px-8 py-5 text-right">လုပ်ဆောင်ချက်</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100 text-sm">
                {filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-primary-50/30 transition-all group">
                    <td className="px-8 py-5">
                      <div className="flex items-center text-left">
                        <img className="h-12 w-12 rounded-2xl object-cover border-2 border-white shadow-md transition-transform group-hover:scale-110" src={s.photo_url || 'https://via.placeholder.com/48'} alt="" />
                        <div className="ml-4">
                          <button onClick={() => setViewingStudent(s)} className="font-black text-gray-900 hover:text-primary-600 text-lg transition-colors leading-none">
                            {s.student_name}
                          </button>
                          <div className="text-xs text-gray-400 font-bold mt-1 uppercase tracking-wider">{s.student_type}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="space-y-2">
                        <span className="px-3 py-1 text-[10px] font-black rounded-full bg-blue-100 text-blue-800 border border-blue-200 uppercase tracking-wider">{s.exam_id}</span>
                        <div className="flex space-x-3 items-center ml-1">
                          {s.is_verified ? <CheckCircle className="w-5 h-5 text-green-500 shadow-sm" title="စီစစ်ပြီး" /> : <AlertCircle className="w-5 h-5 text-amber-400" title="မစီစစ်ရသေး" />}
                          {s.is_card_issued ? <CreditCard className="w-5 h-5 text-blue-500 shadow-sm" title="ကဒ်ထုတ်ပြီး" /> : <CreditCard className="w-5 h-5 text-gray-200" title="ကဒ်မထုတ်ရသေး" />}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-left">
                      <div className="text-gray-900 font-bold text-base leading-tight">{s.address?.split('၊')[0]}</div>
                      <div className="text-xs text-gray-400 font-bold mt-1 italic">{s.address?.split('၊')[1]}</div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex justify-end space-x-2">
                        <button onClick={() => handleUpdateStatus(s.id, 'is_verified', !s.is_verified)} className={`p-2.5 rounded-xl border transition-all ${s.is_verified ? 'bg-green-50 border-green-200 text-green-600' : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-gray-600'}`} title="စီစစ်အတည်ပြုရန်">
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button onClick={() => handleUpdateStatus(s.id, 'is_card_issued', !s.is_card_issued)} className={`p-2.5 rounded-xl border transition-all ${s.is_card_issued ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-gray-600'}`} title="ကဒ်ထုတ်ပြီးကြောင်းမှတ်ရန်">
                          <CreditCard className="w-5 h-5" />
                        </button>
                        <button onClick={() => setSelectedStudent(s)} className="p-2.5 rounded-xl bg-primary-50 text-primary-600 border border-primary-100 hover:bg-primary-100 shadow-sm transition-all"><Printer className="w-5 h-5" /></button>
                        <button onClick={() => setEditingStudent(s)} className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 hover:bg-amber-100 shadow-sm transition-all"><Edit className="w-5 h-5" /></button>
                        <button onClick={() => handleDelete(s.id)} className="p-2.5 rounded-xl bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 shadow-sm transition-all"><Trash2 className="w-5 h-5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Viewing Detail Modal */}
      {viewingStudent && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[3rem] max-w-2xl w-full shadow-2xl overflow-hidden animate-in zoom-in duration-200">
            <div className="bg-primary-600 p-8 text-white flex justify-between items-center">
              <h2 className="text-2xl font-bold tracking-tight">ကျောင်းသား အသေးစိတ်</h2>
              <button onClick={() => setViewingStudent(null)} className="p-2 hover:bg-white/20 rounded-full transition-colors"><X className="w-8 h-8" /></button>
            </div>
            <div className="p-10">
              <div className="flex flex-col md:flex-row gap-10">
                <img className="w-48 h-56 rounded-3xl object-cover shadow-2xl border-4 border-gray-50" src={viewingStudent.photo_url || 'https://via.placeholder.com/192x224'} alt="" />
                <div className="flex-1 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">အမည်</div>
                      <div className="text-xl font-black">{viewingStudent.student_name}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ဖြေဆိုမည့်အဆင့်</div>
                      <div className="text-xl font-black text-primary-700">{viewingStudent.exam_id}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">မှတ်ပုံတင်</div>
                      <div className="text-lg font-bold">{viewingStudent.nrc_number}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ဖုန်းနံပါတ်</div>
                      <div className="text-lg font-bold">{toMyanmarNumber(viewingStudent.phone_number || '-')}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">လိပ်စာ</div>
                    <div className="text-base font-bold leading-relaxed">{viewingStudent.address}</div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end mt-10">
                <button onClick={() => setViewingStudent(null)} className="px-8 py-3 bg-gray-100 text-gray-600 font-black rounded-2xl hover:bg-gray-200 transition-all">ပိတ်မည်</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingStudent && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 font-serif">
          <div className="bg-white rounded-[3rem] p-10 max-w-lg w-full shadow-2xl border border-gray-50 animate-in zoom-in duration-200">
            <h2 className="text-2xl font-bold mb-8">အချက်အလက် ပြင်ဆင်ရန်</h2>
            <form onSubmit={handleEditSave} className="space-y-6 text-left">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1 mb-2">ကျောင်းသားအမည်</label>
                <input type="text" className="w-full rounded-2xl border-gray-200 py-3.5 px-5 font-bold text-lg focus:ring-primary-500 bg-gray-50/50 transition-all" value={editingStudent.student_name} onChange={e => setEditingStudent({...editingStudent, student_name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1 mb-2">အဘအမည်</label>
                <input type="text" className="w-full rounded-2xl border-gray-200 py-3.5 px-5 font-bold bg-gray-50/50" value={editingStudent.father_name} onChange={e => setEditingStudent({...editingStudent, father_name: e.target.value})} />
              </div>
              <div className="flex justify-end space-x-4 pt-8">
                <button type="button" onClick={() => setEditingStudent(null)} className="px-8 py-3 text-gray-500 font-black hover:bg-gray-50 rounded-2xl transition-colors">မလုပ်တော့ပါ</button>
                <button type="submit" className="px-10 py-3 bg-primary-600 text-white rounded-2xl font-black shadow-xl shadow-primary-200 hover:bg-primary-700 transition-all active:scale-95">သိမ်းမည်</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
