import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Award, Printer, Loader2, Trophy, Megaphone } from 'lucide-react'
import { toMyanmarNumber } from '../utils'

export default function Results() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [activeLevel, setActiveLevel] = useState('ပထမဆင့်')
  const [config, setConfig] = useState(null)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        const { data: settings } = await supabase.from('settings').select('*').limit(1).maybeSingle()
        setConfig(settings)

        const { data, error } = await supabase
          .from('registrations')
          .select('*')
          .order('total_marks', { ascending: false })
        
        if (error) throw error
        setStudents(data || [])
      } catch (err) {
        console.error("Fetch error:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const getStatus = (s) => {
    if (!config) return 'pending'
    const m1 = s.marks_mahawa || 0
    const m2 = s.marks_anguttara || 0
    const m3 = s.marks_dhammapada || 0
    
    let passM = 40, passA = 40, passD = 40, distM = 75
    
    if (s.exam_id === "ပထမဆင့်") {
      passM = config.pass_mahawa_lv1; passA = config.pass_anguttara_lv1; passD = config.pass_dhammapada_lv1; distM = config.dist_mark_lv1;
    } else if (s.exam_id === "ဒုတိယဆင့်") {
      passM = config.pass_mahawa_lv2; passA = config.pass_anguttara_lv2; passD = config.pass_dhammapada_lv2; distM = config.dist_mark_lv2;
    } else {
      passM = config.pass_mahawa_lv3; passA = config.pass_anguttara_lv3; passD = config.pass_dhammapada_lv3; distM = config.dist_mark_lv3;
    }
    
    if (m1 < passM || m2 < passA || m3 < passD) return 'ရှုံး'
    const avg = (m1 + m2 + m3) / 3
    return avg >= distM ? 'ဂုဏ်ထူး' : 'အောင်'
  }

  const handlePublish = async () => {
    if (!window.confirm('ရွေးချယ်ထားသော အဆင့်အတွက် အောင်စာရင်းများကို ထုတ်ပြန်ရန် သေချာပါသလား?')) return
    setPublishing(true)
    try {
      const filtered = students.filter(s => s.exam_id === activeLevel)
      for (const s of filtered) {
        await supabase
          .from('registrations')
          .update({ 
            result_status: getStatus(s),
            is_published: true 
          })
          .eq('id', s.id)
      }
      // Re-fetch to show updates
      const { data } = await supabase.from('registrations').select('*').order('total_marks', { ascending: false })
      setStudents(data || [])
      alert('အောင်စာရင်း ထုတ်ပြန်ပြီးပါပြီ။')
    } catch (err) {
      alert(err.message)
    } finally {
      setPublishing(false)
    }
  }

  const filteredStudents = students.filter(s => s.exam_id === activeLevel)

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 font-serif">
      <Loader2 className="w-10 h-10 animate-spin text-primary-500 mb-4" />
      <p className="text-gray-500 font-bold">အချက်အလက်များကို ဆွဲယူနေပါသည်...</p>
    </div>
  )

  return (
    <div className="w-full space-y-6 pb-20 font-serif px-2 md:px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Trophy className="w-10 h-10 text-amber-500" />
          <h1 className="text-2xl font-bold text-gray-900">အောင်စာရင်း စီမံခန့်ခွဲမှု</h1>
        </div>
        <div className="flex space-x-2 print:hidden">
          <button onClick={() => window.print()} className="px-4 py-2 bg-gray-100 rounded-xl font-bold border hover:bg-gray-200 transition-all">
            <Printer className="w-5 h-5 mr-2 inline" /> Print ထုတ်ရန်
          </button>
          <button onClick={handlePublish} disabled={publishing} className="px-6 py-2 bg-primary-600 text-white rounded-xl font-bold shadow-lg hover:bg-primary-700 disabled:opacity-50 transition-all">
            {publishing ? <Loader2 className="w-5 h-5 animate-spin mr-2 inline" /> : <Megaphone className="w-5 h-5 mr-2 inline" />}
            အောင်စာရင်း ထုတ်ပြန်မည်
          </button>
        </div>
      </div>

      <div className="flex space-x-2 overflow-x-auto pb-2 no-scrollbar print:hidden">
        {['ပထမဆင့်', 'ဒုတိယဆင့်', 'တတိယဆင့်'].map(l => (
          <button 
            key={l} 
            onClick={() => setActiveLevel(l)} 
            className={`whitespace-nowrap px-8 py-2.5 rounded-2xl font-bold transition-all ${activeLevel === l ? 'bg-primary-600 text-white shadow-md' : 'bg-white border text-gray-500 hover:bg-gray-50'}`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100 print:border-none print:shadow-none">
        <div className="p-10 border-b-[6px] border-black text-center hidden print:block">
          <h2 className="text-2xl font-bold">{config?.org_name}</h2>
          <h3 className="text-xl font-bold mt-2">{activeLevel} အောင်စာရင်း</h3>
          <p className="text-lg italic mt-1">({toMyanmarNumber(config?.exam_iteration)}) ကြိမ်မြောက် - {config?.exam_year}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50/80 text-[11px] font-black text-gray-400 uppercase tracking-widest border-b">
              <tr>
                <th className="px-6 py-5 text-center w-16">စဉ်</th>
                <th className="px-6 py-5">ခုံနံပါတ်</th>
                <th className="px-6 py-5">အမည်</th>
                <th className="px-4 py-5 text-center">မဟာဝါ</th>
                <th className="px-4 py-5 text-center">အင်္ဂုတ္တိုရ်</th>
                <th className="px-4 py-5 text-center">ဓမ္မပဒ</th>
                <th className="px-4 py-5 text-center font-bold text-primary-600">စုစုပေါင်း</th>
                <th className="px-6 py-5 text-center">အခြေအနေ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredStudents.map((s, index) => {
                const status = getStatus(s)
                return (
                  <tr key={s.id} className="hover:bg-primary-50/20 transition-all group">
                    <td className="px-6 py-5 text-center font-bold text-gray-400">{toMyanmarNumber(index + 1)}</td>
                    <td className="px-6 py-5 font-black text-primary-700 tracking-wider">{s.id_no}</td>
                    <td className="px-6 py-5 font-bold text-gray-900 text-base">{s.student_name}</td>
                    <td className="px-4 py-5 text-center">{toMyanmarNumber(s.marks_mahawa || 0)}</td>
                    <td className="px-4 py-5 text-center">{toMyanmarNumber(s.marks_anguttara || 0)}</td>
                    <td className="px-4 py-5 text-center">{toMyanmarNumber(s.marks_dhammapada || 0)}</td>
                    <td className="px-4 py-5 text-center font-black text-primary-600 text-base">{toMyanmarNumber(s.total_marks || 0)}</td>
                    <td className="px-6 py-5 text-center">
                      <span className={`px-4 py-1 rounded-full text-xs font-black border-2 ${
                        status === 'ဂုဏ်ထူး' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                        status === 'အောင်' ? 'bg-green-50 text-green-700 border-green-200' :
                        'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {status === 'ဂုဏ်ထူး' && <Award className="w-3 h-3 inline mr-1 -mt-1" />}
                        {status}
                      </span>
                    </td>
                  </tr>
                )
              })}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-6 py-20 text-center text-gray-400 font-bold italic">ဤအဆင့်အတွက် ကျောင်းသားစာရင်း မရှိသေးပါ။</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
