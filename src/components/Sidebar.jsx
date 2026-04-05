import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  UserPlus, 
  Contact, 
  GraduationCap, 
  Settings,
  LogOut,
  Trophy
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// cn function ကို ပြန်လည်ထည့်သွင်းခြင်း
function cn(...inputs) {
  return twMerge(clsx(inputs))
}

const menuItems = [
  { icon: LayoutDashboard, label: 'ပင်မစာမျက်နှာ', path: '/dashboard' },
  { icon: UserPlus, label: 'စာရင်းသွင်းရန်', path: '/dashboard/registration' },
  { icon: Contact, label: 'စာဖြေခွင့်ကဒ်များ', path: '/dashboard/admit-cards' },
  { icon: GraduationCap, label: 'ရမှတ်ထည့်သွင်းရန်', path: '/dashboard/marks' },
  { icon: Trophy, label: 'အောင်စာရင်းများ', path: '/dashboard/results' },
  { icon: Settings, label: 'ပြင်ဆင်ချက်များ', path: '/dashboard/settings' },
]

export default function Sidebar() {
  const handleSignOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
      <div className="p-6 text-center">
        <h1 className="text-2xl font-bold text-primary-600 font-serif leading-none">အလင်္ကာရ</h1>
        <p className="text-[10px] text-gray-400 font-bold uppercase mt-2 tracking-widest leading-none">စာမေးပွဲစီမံခန့်ခွဲမှု</p>
      </div>
      
      <nav className="flex-1 px-4 space-y-1 mt-4">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/dashboard'}
            className={({ isActive }) => cn(
              "flex items-center px-4 py-3 text-sm font-bold rounded-2xl transition-all duration-300",
              isActive 
                ? "bg-primary-600 text-white shadow-lg shadow-primary-200" 
                : "text-gray-500 hover:bg-primary-50 hover:text-primary-600"
            )}
          >
            <item.icon className="w-5 h-5 mr-3" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <button
          onClick={handleSignOut}
          className="flex items-center w-full px-4 py-3 text-sm font-bold text-red-500 rounded-2xl hover:bg-red-50 transition-all duration-300"
        >
          <LogOut className="w-5 h-5 mr-3" />
          ထွက်မည်
        </button>
      </div>
    </aside>
  )
}
