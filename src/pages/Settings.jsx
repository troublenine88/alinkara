import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Save, Settings as SettingsIcon, Loader2, CheckCircle, AlertCircle, Award, BookOpen } from 'lucide-react'

export default function Settings() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  
  const [config, setConfig] = useState({
    id: '00000000-0000-0000-0000-000000000001',
    org_name: '',
    exam_iteration: '',
    exam_year: '',
    level1_prefix: 'LV1',
    level2_prefix: 'LV2',
    level3_prefix: 'LV3',
    pass_mahawa_lv1: 40, pass_anguttara_lv1: 40, pass_dhammapada_lv1: 40,
    pass_mahawa_lv2: 40, pass_anguttara_lv2: 40, pass_dhammapada_lv2: 40,
    pass_mahawa_lv3: 40, pass_anguttara_lv3: 40, pass_dhammapada_lv3: 40,
    dist_mark_lv1: 75, dist_mark_lv2: 75, dist_mark_lv3: 75
  })

  useEffect(() => {
    fetchSettings()
  }, [])

  async function fetchSettings() {
    try {
      setLoading(true)
      const { data, error } = await supabase.from('settings').select('*').eq('id', '00000000-0000-0000-0000-000000000001').maybeSingle()
      if (data) setConfig(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const { error } = await supabase.from('settings').upsert({ ...config, updated_at: new Date().toISOString() })
      if (error) throw error
      setMessage({ type: 'success', text: 'ပြင်ဆင်ချက်များ သိမ်းဆည်းပြီးပါပြီ။' })
      setTimeout(() => setMessage(null), 3000)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  const renderLevelSettings = (level, label, color) => {
    const pMahawa = `pass_mahawa_lv${level}`
    const pAngu = `pass_anguttara_lv${level}`
    const pDhamma = `pass_dhammapada_lv${level}`
    const pPrefix = `level${level}_prefix`
    const pDist = `dist_mark_lv${level}`

    return (
      <div className={`p-8 rounded-[2.5rem] border ${color.border} ${color.bg} space-y-6 shadow-sm`}>
        <div className="flex items-center justify-between border-b pb-4 mb-2">
          <h3 className={`text-xl font-black ${color.text}`}>{label}</h3>
          <div className="flex items-center space-x-2">
            <label className="text-xs font-bold text-gray-400">PREFIX:</label>
            <input type="text" className="w-24 rounded-xl border-gray-200 font-bold text-center py-1" value={config[pPrefix]} onChange={e => setConfig({...config, [pPrefix]: e.target.value})} />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="block text-xs font-black text-gray-500 ml-1">မဟာဝါ အောင်မှတ်</label>
            <input type="number" className="w-full rounded-2xl border-gray-200 py-3 px-4 font-bold text-center focus:ring-primary-500 shadow-sm" value={config[pMahawa]} onChange={e => setConfig({...config, [pMahawa]: parseInt(e.target.value) || 0})} />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-black text-gray-500 ml-1">အင်္ဂုတ္တိုရ် အောင်မှတ်</label>
            <input type="number" className="w-full rounded-2xl border-gray-200 py-3 px-4 font-bold text-center focus:ring-primary-500 shadow-sm" value={config[pAngu]} onChange={e => setConfig({...config, [pAngu]: parseInt(e.target.value) || 0})} />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-black text-gray-500 ml-1">ဓမ္မပဒ အောင်မှတ်</label>
            <input type="number" className="w-full rounded-2xl border-gray-200 py-3 px-4 font-bold text-center focus:ring-primary-500 shadow-sm" value={config[pDhamma]} onChange={e => setConfig({...config, [pDhamma]: parseInt(e.target.value) || 0})} />
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-black text-purple-600 ml-1">ပျမ်းမျှ ဂုဏ်ထူးမှတ်</label>
            <input type="number" className="w-full rounded-2xl border-gray-200 py-3 px-4 font-bold text-center border-purple-200 bg-purple-50/30 text-purple-700" value={config[pDist]} onChange={e => setConfig({...config, [pDist]: parseInt(e.target.value) || 0})} />
          </div>
        </div>
      </div>
    )
  }

  if (loading) return <div className="flex flex-col items-center justify-center p-20 space-y-4 font-serif"><Loader2 className="w-10 h-10 animate-spin text-primary-500" /><p className="font-bold italic">ဆွဲယူနေပါသည်...</p></div>

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20 font-serif">
      <div className="flex items-center space-x-4">
        <div className="p-4 bg-primary-100 rounded-3xl shadow-sm"><SettingsIcon className="w-10 h-10 text-primary-600" /></div>
        <div>
          <h1 className="text-3xl font-black text-gray-900">စနစ် ပြင်ဆင်ချက်များ</h1>
          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest italic">အောင်မှတ်နှင့် ID သတ်မှတ်ချက်များ</p>
        </div>
      </div>

      <div className="bg-white shadow-2xl rounded-[3rem] p-12 border border-gray-100">
        <form onSubmit={handleSave} className="space-y-12">
          {message && (
            <div className={`p-5 rounded-2xl flex items-center space-x-3 border animate-in slide-in-from-top-4 ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
              <CheckCircle className="w-6 h-6" /> <span className="font-bold text-lg">{message.text}</span>
            </div>
          )}

          <div className="space-y-8">
            <h3 className="text-xl font-black text-gray-800 border-b-4 border-primary-600 w-fit pb-1">အခြေခံ အချက်အလက်များ</h3>
            <div className="space-y-4">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">စာမေးပွဲကျင်းပသည့် အသင်းအမည်</label>
              <input type="text" required className="w-full rounded-2xl border-gray-200 py-4 px-6 font-bold text-2xl text-gray-800 bg-gray-50/50 shadow-inner" value={config.org_name} onChange={e => setConfig({...config, org_name: e.target.value})} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">အကြိမ်အရေအတွက်</label>
                <input type="text" required className="w-full rounded-2xl border-gray-200 py-4 px-6 font-bold text-xl bg-gray-50/50" value={config.exam_iteration} onChange={e => setConfig({...config, exam_iteration: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest ml-1">ကျင်းပသည့် ခုနှစ်</label>
                <input type="text" required className="w-full rounded-2xl border-gray-200 py-4 px-6 font-bold text-xl bg-gray-50/50" value={config.exam_year} onChange={e => setConfig({...config, exam_year: e.target.value})} />
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <h3 className="text-xl font-black text-gray-800 border-b-4 border-amber-500 w-fit pb-1">အဆင့်အလိုက် အောင်မှတ် သတ်မှတ်ချက်များ</h3>
            <div className="space-y-8">
              {renderLevelSettings(1, "ပထမဆင့်", {bg: 'bg-blue-50/30', border: 'border-blue-100', text: 'text-blue-700'})}
              {renderLevelSettings(2, "ဒုတိယဆင့်", {bg: 'bg-orange-50/30', border: 'border-orange-100', text: 'text-orange-700'})}
              {renderLevelSettings(3, "တတိယဆင့်", {bg: 'bg-emerald-50/30', border: 'border-emerald-100', text: 'text-emerald-700'})}
            </div>
          </div>

          <div className="pt-6">
            <button type="submit" disabled={saving} className="w-full flex justify-center items-center py-6 bg-primary-600 text-white rounded-3xl font-bold text-xl shadow-2xl hover:bg-primary-700 transition-all active:scale-[0.98] disabled:opacity-50">
              {saving ? <Loader2 className="w-7 h-7 animate-spin mr-3" /> : <Save className="w-7 h-7 mr-3" />}
              ပြင်ဆင်ချက်များအားလုံးကို အတည်ပြုသိမ်းဆည်းမည်
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
