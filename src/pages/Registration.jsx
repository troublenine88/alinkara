import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Save, UserPlus, AlertCircle } from 'lucide-react'
import { toMyanmarNumber } from '../utils'
import { toMyanmarNumber } from '../utils'

export default function Registration() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    student_name: '',
    father_name: '',
    nrc_number: '',
    date_of_birth: '',
    exam_level: '',
    phone_number: '',
    monastery: '',
    other_monastery: '',
    city: '',
    state_region: '',
    student_type: '' // ရဟန်း၊ သာမဏေ၊ သီလရှင်
  })

  const [photoFile, setPhotoFile] = useState(null)
  const [certFile, setCertFile] = useState(null)

  const examLevels = ["ပထမဆင့်", "ဒုတိယဆင့်", "တတိယဆင့်"]
  const studentTypes = ["ရဟန်း", "သာမဏေ", "သီလရှင်"]
  
  const statesAndRegions = [
    "ကချင်ပြည်နယ်", "ကယားပြည်နယ်", "ကရင်ပြည်နယ်", "ချင်းပြည်နယ်", 
    "စစ်ကိုင်းတိုင်းဒေသကြီး", "တနင်္သာရီတိုင်းဒေသကြီး", "ပဲခူးတိုင်းဒေသကြီး", 
    "မကွေးတိုင်းဒေသကြီး", "မန္တလေးတိုင်းဒေသကြီး", "မွန်ပြည်နယ်", 
    "ရခိုင်ပြည်နယ်", "ရန်ကုန်တိုင်းဒေသကြီး", "ရှမ်းပြည်နယ်", "ဧရာဝတီတိုင်းဒေသကြီး", "နေပြည်တော်"
  ]

  const monasteries = [
    "မဟာဂန္ဓာရုံကျောင်းတိုက်",
    "မစိုးရိမ်တိုက်သစ်",
    "ဗဟန်းသာသနာ့ရိပ်သာ",
    "Other (စာရင်းတွင်မပါပါက ရွေးရန်)"
  ]

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const uploadFile = async (file, path) => {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`
    const filePath = `${path}/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('student-assets')
      .upload(filePath, file)

    if (uploadError) throw uploadError

    const { data } = supabase.storage.from('student-assets').getPublicUrl(filePath)
    return data.publicUrl
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      let photo_url = ''
      let previous_certificate_url = ''

      if (photoFile) photo_url = await uploadFile(photoFile, 'photos')
      if (certFile) previous_certificate_url = await uploadFile(certFile, 'certificates')

      const finalMonastery = formData.monastery === "Other (စာရင်းတွင်မပါပါက ရွေးရန်)" 
        ? formData.other_monastery 
        : formData.monastery

      // Get count of students in same level to generate ID
      const { count, error: countError } = await supabase
        .from('registrations')
        .select('*', { count: 'exact', head: true })
        .eq('exam_id', formData.exam_level)

      // Fetch current settings to get prefixes
      const { data: settings } = await supabase.from('settings').select('*').single()
      
      let levelPrefix = ""
      if (formData.exam_level === "ပထမဆင့်") levelPrefix = settings?.level1_prefix || "LV1"
      else if (formData.exam_level === "ဒုတိယဆင့်") levelPrefix = settings?.level2_prefix || "LV2"
      else levelPrefix = settings?.level3_prefix || "LV3"
      
      const idNo = `${levelPrefix}-${toMyanmarNumber(String((count || 0) + 1).padStart(4, '0'))}`

      const submitData = {
        student_name: formData.student_name,
        father_name: formData.father_name,
        nrc_number: formData.nrc_number,
        date_of_birth: formData.date_of_birth,
        exam_id: formData.exam_level,
        student_type: formData.student_type,
        id_no: idNo,
        phone_number: formData.phone_number,
        address: `${finalMonastery}၊ ${formData.city}၊ ${formData.state_region}`,
        photo_url,
        previous_certificate_url
      }

      const { error } = await supabase.from('registrations').insert([submitData])
      if (error) throw error

      setSuccess(true)
      setFormData({
        student_name: '', father_name: '', nrc_number: '', date_of_birth: '',
        exam_level: '', student_type: '', phone_number: '', monastery: '', 
        other_monastery: '', city: '', state_region: ''
      })
      setPhotoFile(null)
      setCertFile(null)
      
      e.target.reset()
      
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate font-serif">
            စာမေးပွဲ အဆင့်အလိုက် စာရင်းသွင်းခြင်း
          </h2>
          <p className="mt-1 text-sm text-gray-500 font-medium italic">အဆင့် (၃) ဆင့်လုံး အောင်မြင်ပါက "အလင်္ကာရ" ဘွဲ့ ပေးအပ်မည်။</p>
        </div>
      </div>

      <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-100">
        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-xl flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="p-4 bg-green-50 text-green-700 rounded-xl flex items-center space-x-3">
              <UserPlus className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm font-medium">စာရင်းသွင်းခြင်း အောင်မြင်ပါသည်။</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-y-6 gap-x-6 sm:grid-cols-6">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">ဖြေဆိုမည့်အဆင့်</label>
              <select
                name="exam_level"
                required
                className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500 py-2.5 px-4 border shadow-sm bg-white"
                value={formData.exam_level}
                onChange={handleChange}
              >
                <option value="">-- အဆင့်ရွေးချယ်ရန် --</option>
                {examLevels.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">အမျိုးအစား</label>
              <select
                name="student_type"
                required
                className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500 py-2.5 px-4 border shadow-sm bg-white"
                value={formData.student_type}
                onChange={handleChange}
              >
                <option value="">-- ရွေးချယ်ရန် --</option>
                {studentTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">လိုင်စင်ဓာတ်ပုံ တင်ရန်</label>
              <input
                type="file"
                accept="image/*"
                required
                onChange={(e) => setPhotoFile(e.target.files[0])}
                className="w-full text-xs text-gray-500 file:mr-2 file:py-2 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
              />
            </div>

            {(formData.exam_level === "ဒုတိယဆင့်" || formData.exam_level === "တတိယဆင့်") && (
              <div className="sm:col-span-6 bg-blue-50 p-4 rounded-xl border border-blue-100 animate-in fade-in duration-500">
                <label className="block text-sm font-semibold text-blue-800 mb-2">
                  ရှေ့အဆင့် အောင်လက်မှတ် တင်ပြရန် ({formData.exam_level === "ဒုတိယဆင့်" ? "ပထမဆင့်" : "ဒုတိယဆင့်"} အောင်လက်မှတ်)
                </label>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  required
                  onChange={(e) => setCertFile(e.target.files[0])}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-white file:text-blue-700 hover:file:bg-blue-100 border border-blue-200 rounded-lg p-1"
                />
              </div>
            )}

            <div className="sm:col-span-3">
              <label className="block text-sm font-semibold text-gray-700 mb-1">ကျောင်းသားအမည်</label>
              <input
                type="text"
                name="student_name"
                required
                className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500 py-2.5 px-4 border shadow-sm"
                value={formData.student_name}
                onChange={handleChange}
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-sm font-semibold text-gray-700 mb-1">အဘအမည်</label>
              <input
                type="text"
                name="father_name"
                required
                className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500 py-2.5 px-4 border shadow-sm"
                value={formData.father_name}
                onChange={handleChange}
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-sm font-semibold text-gray-700 mb-1">မှတ်ပုံတင်အမှတ်</label>
              <input
                type="text"
                name="nrc_number"
                required
                className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500 py-2.5 px-4 border shadow-sm"
                value={formData.nrc_number}
                onChange={handleChange}
                placeholder="၁၂/မရက(နိုင်)၁၂၃၄၅၆"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-sm font-semibold text-gray-700 mb-1">မွေးသက္ကရာဇ်</label>
              <input
                type="date"
                name="date_of_birth"
                required
                className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500 py-2.5 px-4 border shadow-sm"
                value={formData.date_of_birth}
                onChange={handleChange}
              />
            </div>

            <div className="sm:col-span-6 border-t border-gray-100 pt-6">
              <h3 className="text-sm font-bold text-primary-700 uppercase tracking-wider mb-4">လိပ်စာ အချက်အလက်</h3>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">ကျောင်းတိုက်</label>
                  <select
                    name="monastery"
                    required
                    className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500 py-2.5 px-4 border shadow-sm bg-white"
                    value={formData.monastery}
                    onChange={handleChange}
                  >
                    <option value="">-- ရွေးချယ်ရန် --</option>
                    {monasteries.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>

                {formData.monastery === "Other (စာရင်းတွင်မပါပါက ရွေးရန်)" && (
                  <div className="sm:col-span-1 animate-in fade-in zoom-in duration-300">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">ကျောင်းတိုက်အမည် ရိုက်ထည့်ရန်</label>
                    <input
                      type="text"
                      name="other_monastery"
                      required
                      className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500 py-2.5 px-4 border shadow-sm"
                      value={formData.other_monastery}
                      onChange={handleChange}
                    />
                  </div>
                )}

                <div className="sm:col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">မြို့</label>
                  <input
                    type="text"
                    name="city"
                    required
                    className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500 py-2.5 px-4 border shadow-sm"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>

                <div className="sm:col-span-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">တိုင်းဒေသကြီး/ပြည်နယ်</label>
                  <select
                    name="state_region"
                    required
                    className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500 py-2.5 px-4 border shadow-sm bg-white"
                    value={formData.state_region}
                    onChange={handleChange}
                  >
                    <option value="">-- ရွေးချယ်ရန် --</option>
                    {statesAndRegions.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-sm font-semibold text-gray-700 mb-1">ဖုန်းနံပါတ်</label>
              <input
                type="text"
                name="phone_number"
                className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500 py-2.5 px-4 border shadow-sm"
                value={formData.phone_number}
                onChange={handleChange}
                placeholder="၀၉..."
              />
            </div>
          </div>

          <div className="pt-8 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-8 py-3 border border-transparent text-base font-bold rounded-xl shadow-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all transform hover:-translate-y-0.5"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div>
              ) : (
                <><Save className="w-5 h-5 mr-2" /> စာရင်းသွင်းမည်</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
