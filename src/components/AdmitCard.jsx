import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Printer, Loader2 } from 'lucide-react'
import { toMyanmarNumber } from '../utils'

export default function AdmitCard({ student }) {
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function getSettings() {
      try {
        setLoading(true)
        const { data, error } = await supabase
          .from('settings')
          .select('*')
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle()
        
        if (data) {
          setConfig(data)
        }
      } catch (err) {
        console.error('Error fetching settings:', err)
      } finally {
        setLoading(false)
      }
    }
    getSettings()
  }, [])

  const handlePrint = () => {
    window.print()
  }

  if (loading) return (
    <div className="flex justify-center p-8">
      <Loader2 className="w-6 h-6 animate-spin text-primary-500" />
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20 font-serif">
      <div className="flex justify-end print:hidden">
        <button
          onClick={handlePrint}
          className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 font-bold shadow-lg transition-all"
        >
          <Printer className="w-5 h-5 mr-2" />
          ကဒ်ထုတ်ရန် (Print)
        </button>
      </div>

      <div className="print-wrapper flex justify-center items-center">
        <div className="print-section bg-white border-2 border-black relative overflow-hidden flex flex-col w-[105mm] h-[148mm] shadow-2xl print:shadow-none">
          
          {/* Header */}
          <div className="text-center p-3 border-b-2 border-black space-y-1">
            <h1 className="text-[16px] font-bold text-black leading-tight">
              {config?.org_name || 'စာမေးပွဲအသင်းအမည်'}
            </h1>
            <p className="text-[14px] font-bold uppercase tracking-wider border-y border-black py-1">စာဖြေခွင့်ကဒ် (ADMIT CARD)</p>
            <div className="flex justify-center items-center space-x-3 text-[12px]">
               <span className="font-bold px-2 py-0.5 bg-black text-white">
                  ({config?.exam_iteration ? toMyanmarNumber(config.exam_iteration) : '၁'}) ကြိမ်မြောက်
               </span>
               <span className="font-bold">
                 {config?.exam_year ? toMyanmarNumber(config.exam_year) : '၂၀၂၆'} ခုနှစ်
               </span>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-4 flex-1 flex flex-col space-y-4 text-[14px]">
            <div className="flex justify-between items-start">
              <div className="space-y-3 flex-1 pr-3 text-left">
                 <div className="space-y-0.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase">ID No / ခုံနံပါတ်</label>
                  <p className="text-[18px] font-bold text-black leading-none">{student.id_no || 'စောင့်ဆိုင်းဆဲ'}</p>
                </div>
                <div className="space-y-0.5">
                  <label className="text-[10px] font-bold text-gray-500 uppercase">Name / အမည်</label>
                  <p className="text-[16px] font-bold border-b border-black pb-0.5 leading-none">{student.student_name}</p>
                </div>
              </div>
              
              {/* Photo Box */}
              <div className="flex-shrink-0">
                <div className="w-24 h-32 border-2 border-black overflow-hidden bg-gray-50">
                  {student.photo_url ? (
                    <img src={student.photo_url} alt="Student" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-center p-2 text-gray-400 font-bold uppercase text-[10px]">
                      PHOTO
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-left">
              <div className="space-y-0.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Level / အဆင့်</label>
                <p className="text-[14px] font-bold border-b border-black pb-0.5">{student.exam_id}</p>
              </div>
              <div className="space-y-0.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase">Type / အမျိုးအစား</label>
                <p className="text-[14px] font-bold border-b border-black pb-0.5">{student.student_type}</p>
              </div>
            </div>

            <div className="space-y-0.5 text-left">
              <label className="text-[10px] font-bold text-gray-500 uppercase">Father Name / အဘအမည်</label>
              <p className="text-[14px] font-bold border-b border-black pb-0.5">{student.father_name}</p>
            </div>

            <div className="space-y-0.5 text-left">
              <label className="text-[10px] font-bold text-gray-500 uppercase">Address / နေရပ်လိပ်စာ</label>
              <p className="text-[12px] font-bold border-b border-black pb-0.5 leading-relaxed">{student.address}</p>
            </div>
          </div>

          {/* Signatures Section */}
          <div className="p-4 pt-0 grid grid-cols-2 gap-8 text-center mt-auto pb-4">
            <div className="space-y-1">
              <div className="h-[1px] w-full bg-black"></div>
              <p className="text-[10px] font-bold uppercase">ကျောင်းသား လက်မှတ်</p>
            </div>
            <div className="space-y-1">
              <div className="h-[1px] w-full bg-black"></div>
              <p className="text-[10px] font-bold uppercase">တာဝန်ခံ လက်မှတ်</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body { background: white !important; margin: 0 !important; padding: 0 !important; }
          body * { visibility: hidden; }
          .print-wrapper, .print-wrapper * { visibility: visible; }
          .print-wrapper {
            position: fixed; left: 0; top: 0; width: 100%; height: 100%;
            display: flex !important; align-items: center !important; justify-content: center !important;
          }
          .print-section { 
            position: relative !important; width: 105mm !important; height: 148mm !important;
            border: 5px solid black !important; box-sizing: border-box !important; margin: 0 !important; padding: 0 !important;
          }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          @page { size: 105mm 148mm; margin: 0; }
        }
      `}</style>
    </div>
  )
}
