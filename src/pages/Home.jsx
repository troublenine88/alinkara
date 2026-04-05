import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Link } from 'react-router-dom'
import { Users, FileText, CheckCircle, Trophy, Loader2, ArrowRight } from 'lucide-react'
import { toMyanmarNumber } from '../utils'

export default function Home() {
  const [stats, setStats] = useState([
    { label: 'စုစုပေါင်း စာရင်းသွင်းမှု', value: '၀', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'စီစစ်အတည်ပြုပြီး', value: '၀', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'ကဒ်ထုတ်ပေးပြီးစီးမှု', value: '၀', icon: FileText, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'အောင်မြင်သူ အရေအတွက်', value: '၀', icon: Trophy, color: 'text-purple-600', bg: 'bg-purple-50' },
  ])
  const [recentStudents, setRecentStudents] = useState([])
  const [loading, setLoading] = useState(true)

  async function fetchDashboardData() {
    try {
      setLoading(true)
      const { data: students, error } = await supabase
        .from('registrations')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      if (students) {
        const total = students.length
        const verified = students.filter(s => s.is_verified).length
        const issued = students.filter(s => s.is_card_issued).length
        const passed = students.filter(s => s.result_status === 'အောင်' || s.result_status === 'ဂုဏ်ထူး').length

        setStats([
          { label: 'စုစုပေါင်း စာရင်းသွင်းမှု', value: toMyanmarNumber(total), icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'စီစစ်အတည်ပြုပြီး', value: toMyanmarNumber(verified), icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'ကဒ်ထုတ်ပေးပြီးစီးမှု', value: toMyanmarNumber(issued), icon: FileText, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'အောင်မြင်သူ အရေအတွက်', value: toMyanmarNumber(passed), icon: Trophy, color: 'text-purple-600', bg: 'bg-purple-50' },
        ])

        setRecentStudents(students.slice(0, 5))
      }
    } catch (err) {
      console.error('Dashboard Data Error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 space-y-4 font-serif">
      <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
      <p className="text-gray-500 font-bold italic">အချက်အလက်များကို ဆွဲယူနေပါသည်...</p>
    </div>
  )

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 font-serif">
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">ပင်မစာမျက်နှာ အကျဉ်းချုပ်</h1>
        <p className="mt-1 text-base text-gray-500 font-medium italic">လက်ရှိ စာမေးပွဲကာလ လုပ်ငန်းဆောင်ရွက်မှု အခြေအနေများ။</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-8 rounded-[2rem] shadow-xl border border-gray-100 flex items-center space-x-5 transition-all hover:scale-105">
            <div className={`p-4 rounded-2xl ${stat.bg}`}>
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-3xl font-black text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800">နောက်ဆုံး စာရင်းသွင်းမှုများ</h3>
            <Link to="/dashboard/admit-cards" className="text-primary-600 text-sm font-bold flex items-center hover:underline">
              အားလုံးကြည့်မည် <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          <div className="space-y-4">
            {recentStudents.length > 0 ? (
              recentStudents.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-700 shadow-sm">
                      {s.student_name ? s.student_name[0] : '?'}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 leading-tight">{s.student_name}</p>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">
                        {s.exam_id} • {s.student_type}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${s.is_verified ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-amber-100 text-amber-700 border border-amber-200'}`}>
                    {s.is_verified ? 'Verified' : 'Pending'}
                  </span>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400 italic font-bold">
                <p>စာရင်းသွင်းထားသူ မရှိသေးပါ။</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-primary-600 p-8 rounded-[2.5rem] shadow-2xl text-white flex flex-col">
          <h3 className="text-xl font-bold mb-2">အမြန် လုပ်ဆောင်ချက်များ</h3>
          <p className="text-primary-100 text-sm font-medium mb-8 leading-relaxed opacity-80 italic">စာမေးပွဲစီမံခန့်ခွဲမှုကို ဤနေရာမှ အမြန် စတင်ပါ။</p>
          
          <div className="space-y-4">
            <Link to="/dashboard/registration" className="flex items-center justify-center w-full py-4 px-6 bg-white/10 hover:bg-white/20 rounded-2xl font-bold transition-all border border-white/10 shadow-lg active:scale-95">
              ကျောင်းသားအသစ်သွင်းရန်
            </Link>
            <Link to="/dashboard/marks" className="flex items-center justify-center w-full py-4 px-6 bg-white/10 hover:bg-white/20 rounded-2xl font-bold transition-all border border-white/10 shadow-lg active:scale-95">
              ရမှတ်များ ထည့်သွင်းရန်
            </Link>
            <Link to="/dashboard/results" className="flex items-center justify-center w-full py-4 px-6 bg-white/10 hover:bg-white/20 rounded-2xl font-bold transition-all border border-white/10 shadow-lg active:scale-95">
              အောင်စာရင်း စစ်ဆေးရန်
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
